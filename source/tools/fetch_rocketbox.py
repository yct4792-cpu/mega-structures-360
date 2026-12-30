"""python3 -I tools/fetch_rocketbox.py WORK_DIR  -- only needed to add or change the people.
   Downloads just the files tools/people.py uses from Microsoft Rocketbox (MIT) into WORK_DIR/files."""
import os, subprocess, sys
work = os.path.abspath(sys.argv[1]); repo = os.path.join(work, 'repo'); files = os.path.join(work, 'files')
git = lambda *a: subprocess.run(['git', '-C', repo, *a], check=True, capture_output=True).stdout
if not os.path.isdir(repo):
    subprocess.run(['git', 'clone', '--filter=blob:none', '--no-checkout', '--depth=1', 'https://github.com/microsoft/Microsoft-Rocketbox.git', repo], check=True)
import importlib.util, ast
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'people.py'), encoding='utf-8').read()
def table(name):
    for n in ast.parse(src).body:
        if isinstance(n, ast.Assign) and getattr(n.targets[0], 'id', '') == name: return ast.literal_eval(n.value)
CHARS, MOTIONS = table('CHARS'), table('MOTIONS')
tree = git('ls-tree', '-r', '--name-only', 'HEAD').decode().splitlines()
def save(path, dest):
    os.makedirs(os.path.dirname(dest), exist_ok=True); open(dest, 'wb').write(git('show', 'HEAD:' + path))
for _, (name, _g) in CHARS.items():
    base = next(p for p in tree if p.endswith(f'/{name}/Export/{name}_facial.fbx'))
    save(base, f'{files}/{name}/model.fbx')
    for p in tree:
        if p.startswith(base.rsplit('/Export/', 1)[0] + '/Textures/') and p.endswith(('_color.tga', '_normal.tga')):
            save(p, f'{files}/{name}/{os.path.basename(p)}')
    print(name)
for _, (motion, kind) in MOTIONS.items():
    folder = 'all_animations_max_motextr_xy' if kind == 'travel' else 'all_animations_max_motextr_static'
    for g in 'fm':
        save(f'Assets/Animations/{folder}/{g}_{motion}.max.fbx', f'{files}/anim/{g}_{motion}.fbx')
print('files in', files, '-> python3 tools/people.py', files, 'data/people')
