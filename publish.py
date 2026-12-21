"""puts the wiki online, and sends the wiki links in the client and core to their own repos. safe to run again."""
import os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__)); DEV = os.path.dirname(HERE)
OWNER, NAME = "devkamii", "techron-wiki"
REPO, SITE = f"{OWNER}/{NAME}", f"https://{OWNER}.github.io/{NAME}/"
AUTH = ["-c", "credential.helper=", "-c", "credential.helper=!gh auth git-credential"]
WHO = ["-c", "user.name=kami", "-c", "user.email=kami@techron.invalid"]


def run(*a, cwd=HERE, ok=False, quiet=False):
    try:
        r = subprocess.run(a, cwd=cwd, text=True, capture_output=quiet, encoding="utf8", errors="replace")
    except FileNotFoundError:
        sys.exit(f"\n{a[0]} isn't installed, or this window can't find it.")
    if r.returncode and not ok:
        sys.exit(f"\nthat didn't work: {' '.join(a[:4])}\n{(r.stderr or '') if quiet else ''}")
    return r


def git(*a, cwd=HERE, **k):
    return run("git", *AUTH, *WHO, *a, cwd=cwd, **k)


def me():
    r = run("gh", "api", "user", "-q", ".login", ok=True, quiet=True)
    return r.stdout.strip() if r.returncode == 0 else ""


if me() != OWNER:
    run("gh", "auth", "switch", "--user", OWNER, ok=True, quiet=True)
if me() != OWNER:
    print(f"sign in to github as {OWNER} in the browser that opens")
    run("gh", "auth", "login", "--hostname", "github.com", "--git-protocol", "https", "--web")
    if me() != OWNER:
        sys.exit(f"that was another account. sign in as {OWNER} and run this again.")

print("\n1. the wiki")
if not os.path.isdir(os.path.join(HERE, ".git")):
    git("init", "-q", "-b", "main")
git("add", "-A")
if git("diff", "--cached", "--quiet", ok=True).returncode:
    git("commit", "-q", "-m", "techron wiki")
if run("gh", "repo", "view", REPO, ok=True, quiet=True).returncode:
    run("gh", "repo", "create", REPO, "--public", "--description", "The Techron wiki: every item, its lore, recipes, uses and how to get it", "--homepage", SITE)
if git("remote", "get-url", "origin", ok=True, quiet=True).returncode:
    git("remote", "add", "origin", f"https://github.com/{REPO}.git")
git("push", "-u", "origin", "main")

print("\n2. github pages")
if run("gh", "api", f"repos/{REPO}/pages", ok=True, quiet=True).returncode:
    run("gh", "api", "-X", "POST", f"repos/{REPO}/pages", "-f", "source[branch]=main", "-f", "source[path]=/docs", quiet=True)

print("\n3. the links in the game and the launcher")
J = "src/main/java/dev/kami/"
for folder, files, message in [
    ("techron core/mod", ["gradle.properties", J + "techroncore/client/CoreClient.java", J + "techroncore/client/WikiScreen.java"], "/wiki asks, then opens the techron wiki (0.2.2)"),
    ("techron client/mod", ["gradle.properties", J + "techronclient/MenuScreen.java", J + "techronclient/TechronClient.java", J + "techronclient/TechronTitle.java"], "wiki button on the title screen, pause menu and client settings (0.3.2)"),
    (".", ["techron client/launcher/main.go", "techron client/launcher/ui/index.html", "techron client/launcher/ui/app.js", "techron client/launcher/ui/style.css"], "techron client: wiki button in the launcher"),
]:
    at = os.path.normpath(os.path.join(DEV, folder))
    git("add", "--", *files, cwd=at)
    if git("diff", "--cached", "--quiet", "--", *files, cwd=at, ok=True).returncode:
        git("commit", "-q", "-m", message, "--", *files, cwd=at)       # only these files, nothing else you're working on
    if git("push", cwd=at, ok=True).returncode:
        print(f"   {folder} is saved on this pc, but wasn't pushed")

print("\n4. waiting for the site, usually a minute or two")
for _ in range(40):
    r = run("gh", "api", f"repos/{REPO}/pages/builds/latest", "-q", ".status", ok=True, quiet=True)
    if r.stdout.strip() == "built":
        break
    if r.stdout.strip() == "errored":
        sys.exit("github couldn't build the page. run this again in a few minutes.")
    time.sleep(6)
print(f"\ndone: {SITE}")
if os.name == "nt":
    os.startfile(SITE)
