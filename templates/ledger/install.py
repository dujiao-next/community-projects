#!/usr/bin/env python3
"""Install Ledger in a Dujiao-Next source tree. The changes are applied together."""

import argparse
from pathlib import Path
import subprocess
import sys


PACKAGE = Path(__file__).resolve().parent


def source_patch():
    patch = bytearray((PACKAGE / "integration/dujiao-next.patch").read_bytes())
    for directory in ("frontend", "internal"):
        for path in sorted((PACKAGE / directory).rglob("*")):
            if not path.is_file() or path.suffix not in {".vue", ".ts", ".js", ".css", ".go"}:
                continue
            relative = str(path.relative_to(PACKAGE))
            result = subprocess.run(
                ["git", "diff", "--no-index", "--no-ext-diff", "--no-color",
                 "--binary", "--src-prefix=a/", "--dst-prefix=b/", "--", "/dev/null", relative],
                cwd=PACKAGE, stdout=subprocess.PIPE,
            )
            if result.returncode != 1:
                raise SystemExit(f"无法读取模板源码 {relative}")
            patch.extend(result.stdout)
    return bytes(patch)


def main():
    parser = argparse.ArgumentParser(description="将 Ledger 安装到 Dujiao-Next 源码目录")
    parser.add_argument("source", type=Path, help="含有 go.mod 和 frontend/ 的 Dujiao-Next 根目录")
    parser.add_argument("--check", action="store_true", help="仅检查是否可以安装")
    args = parser.parse_args()
    target = args.source.resolve()
    module = target / "go.mod"
    if not module.is_file() or "module github.com/dujiao-next" not in module.read_text().splitlines():
        parser.error("请指定 Dujiao-Next 源码根目录")

    patch = source_patch()
    command = ["git", "apply", "--whitespace=nowarn"]
    def check(reverse=False):
        options = ["--reverse"] if reverse else []
        return subprocess.run(command + options + ["--check", "-"], cwd=target,
                              input=patch, stderr=subprocess.PIPE)

    result = check()
    if result.returncode:
        if check(reverse=True).returncode == 0:
            print("Ledger 已安装。")
            return
        sys.stderr.buffer.write(result.stderr)
        raise SystemExit("当前源码与补丁有冲突。请核对 README 中的上游版本及本地改动。")
    if args.check:
        print("检查通过，可以安装 Ledger。")
        return
    subprocess.run(command + ["-"], cwd=target, input=patch, check=True)
    print("Ledger 源码已安装。请按 README 构建前台、后台和服务端，再在后台选择 Ledger。")


if __name__ == "__main__":
    main()
