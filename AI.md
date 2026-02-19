# AI Instructions

## Environment
- This project is hosted in **WSL (Ubuntu)**.
- When running shell commands, always run them within the WSL environment using the Ubuntu distribution.
- Command pattern: `wsl -d Ubuntu -e bash -c "cd /home/will/source-interview/... && <command>"`
- Avoid running Node.js or Prisma commands directly from the Windows host to prevent file locking (`EPERM`) and path mismatch (`UNC`) issues.
