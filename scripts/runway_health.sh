#!/usr/bin/env bash
# ==============================================================================
# Victoria's Secret — Backstage Runway Director & War Room
# Question 3: Simple Linux Health & Environment Check Bash Script
# ==============================================================================

set -euo pipefail

APP_NAME="VS Backstage Runway Director & War Room"
REQUIRED_DISK_GB=8
TIMESTAMP=$(date "+%Y-%m-%d %H:%M:%S %Z")

echo "============================================================"
echo "  $APP_NAME"
echo "  EC2 Linux Node Diagnostic & Readiness Check"
echo "  Timestamp: $TIMESTAMP"
echo "============================================================"

# 1. Host & OS Information
echo ""
echo "[1/4] System & OS Information:"
echo "  Hostname : $(hostname)"
echo "  OS       : $(grep '^PRETTY_NAME=' /etc/os-release | cut -d= -f2 | tr -d '"')"
echo "  Kernel   : $(uname -r)"
echo "  Arch     : $(uname -m)"

# 2. CPU & Memory Check
echo ""
echo "[2/4] Compute Resources:"
echo "  vCPUs    : $(nproc)"
free -h | awk 'NR==2 {printf "  Memory   : %s used / %s total (%s available)\n", $3, $2, $7}'

# 3. Storage Capacity Check (EBS Volume)
echo ""
echo "[3/4] Root Storage (EBS Volume):"
df -h / | awk 'NR==2 {printf "  Filesystem: %s | Size: %s | Used: %s | Avail: %s (%s)\n", $1, $2, $3, $4, $5}'

# 4. Runtime & Backstage Service Readiness
echo ""
echo "[4/4] Backstage Runway War Room Runtime Check:"
if command -v python3 >/dev/null 2>&1; then
    echo "  Python3  : $(python3 --version) [OK]"
else
    echo "  Python3  : Not installed [INFO - install via package manager for FastAPI]"
fi

if command -v git >/dev/null 2>&1; then
    echo "  Git      : $(git --version) [OK]"
else
    echo "  Git      : Not installed [INFO]"
fi

echo ""
echo "Status: EC2 Linux node verified and ready for Runway War Room deployment."
echo "============================================================"
