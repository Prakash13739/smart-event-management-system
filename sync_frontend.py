import shutil
import os

base_dir = "d:/smart event management system"
src_dir = os.path.join(base_dir, "frontend")
dest_dirs = [
    os.path.join(base_dir, "api-gateway/src/main/resources/static"),
    os.path.join(base_dir, "auth-service/src/main/resources/static")
]

def sync():
    for dest in dest_dirs:
        print(f"Syncing {src_dir} to {dest}...")
        if os.path.exists(dest):
            shutil.rmtree(dest)
        # copytree creates the destination folder automatically
        shutil.copytree(src_dir, dest)
    print("Sync complete!")

if __name__ == "__main__":
    sync()
