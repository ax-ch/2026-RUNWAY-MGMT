# Assignment 11 (Questions 3–6): AWS EC2 Provisioning, Architectural Analysis & Three-Tier Design

**Project:** Victoria’s Secret — Backstage Runway Director & War Room  
**Stack:** React + Vite (Frontend) · Python 3.13 + FastAPI (Backend, In-Memory `show_database`)

---

## Question 3 (10 Points): AWS EC2 Linux Provisioning & Bash Script Execution

### 3.1 Capacity & Budget Justification
- **Instance Type:** `t2.micro` or `t3.micro` (1–2 vCPU, 1 GiB RAM) — **AWS Free Tier eligible**, keeping cost at **\$0.00/month** within Free Tier limits while comfortably running lightweight Linux diagnostics and a FastAPI/React prototype.
- **Operating System:** **Amazon Linux 2023 AMI** (or **Ubuntu Server 24.04 LTS**), 64-bit (x86_64).
- **Storage Capacity:** **10 GB `gp3` EBS Root Volume** (adjusted for budget and task requirements: Amazon Linux 2023 requires ~2–3 GB for the OS, leaving ~7 GB free for Python virtual environments, Node build artifacts, logs, and scripts without over-provisioning).

### 3.2 Step-by-Step Provisioning & Execution Guide (Screenshot Checklist)

Follow these steps in the **AWS Management Console** and capture a screenshot at each marked checkpoint:

1. **Open EC2 Console & Click "Launch Instance"**
   - Sign in to the AWS Console → Navigate to **EC2** → **Instances** → Click **Launch instances**.
   - **Name:** `vs-runway-war-room-ec2`
   - 📸 **Screenshot 1:** *EC2 Launch Instance — Name and Application/OS Image (`Amazon Linux 2023 AMI`, Free tier eligible).*

2. **Choose Instance Type & Key Pair**
   - **Instance type:** Select `t2.micro` (or `t3.micro`).
   - **Key pair (login):** Create a new key pair (e.g., `vs-runway-key.pem`, RSA, `.pem` format) or select *Proceed without a key pair* if using **EC2 Instance Connect** in the browser.
   - 📸 **Screenshot 2:** *Instance Type (`t2.micro`/`t3.micro`) and Key Pair configuration.*

3. **Configure Network (Security Group) & Storage (`10 GB`)**
   - **Network settings:** Create security group allowing:
     - **SSH (`22`)** from **My IP** (required for terminal access / EC2 Instance Connect).
     - *(Optional)* **HTTP (`80`)** or Custom TCP (`8001`) if testing web traffic.
   - **Configure storage:** Set root volume to **`10` GiB `gp3`**.
   - 📸 **Screenshot 3:** *Security Group rules and Configure Storage showing `10 GiB gp3`.*

4. **Launch & Verify Running Instance**
   - Click **Launch instance** → Go to **Instances** → Wait until **Instance state** is `Running` and **Status check** shows `2/2 checks passed`.
   - 📸 **Screenshot 4:** *EC2 Instances dashboard showing `vs-runway-war-room-ec2` in `Running` state with Public IPv4 address.*

5. **Connect to the Linux Instance**
   - Select the instance → Click **Connect** → Choose **EC2 Instance Connect** (browser terminal) and click **Connect** (or SSH from PowerShell: `ssh -i .\vs-runway-key.pem ec2-user@<PUBLIC_IP>`).
   - 📸 **Screenshot 5:** *Connected Linux bash terminal prompt (`[ec2-user@ip-... ~]$`).*

6. **Create, Make Executable, and Run the Bash Script**
   - Copy/create the script from [`scripts/runway_health.sh`](file:///c:/00_CodingStuff/cloud-vs/scripts/runway_health.sh) on the EC2 instance:
     ```bash
     cat << 'EOF' > runway_health.sh
     #!/usr/bin/env bash
     set -euo pipefail

     APP_NAME="VS Backstage Runway Director & War Room"
     TIMESTAMP=$(date "+%Y-%m-%d %H:%M:%S %Z")

     echo "============================================================"
     echo "  $APP_NAME"
     echo "  EC2 Linux Node Diagnostic & Readiness Check"
     echo "  Timestamp: $TIMESTAMP"
     echo "============================================================"

     echo ""
     echo "[1/4] System & OS Information:"
     echo "  Hostname : $(hostname)"
     echo "  OS       : $(grep '^PRETTY_NAME=' /etc/os-release | cut -d= -f2 | tr -d '"')"
     echo "  Kernel   : $(uname -r)"
     echo "  Arch     : $(uname -m)"

     echo ""
     echo "[2/4] Compute Resources:"
     echo "  vCPUs    : $(nproc)"
     free -h | awk 'NR==2 {printf "  Memory   : %s used / %s total (%s available)\n", $3, $2, $7}'

     echo ""
     echo "[3/4] Root Storage (EBS Volume):"
     df -h / | awk 'NR==2 {printf "  Filesystem: %s | Size: %s | Used: %s | Avail: %s (%s)\n", $1, $2, $3, $4, $5}'

     echo ""
     echo "[4/4] Backstage Runway War Room Runtime Check:"
     if command -v python3 >/dev/null 2>&1; then
         echo "  Python3  : $(python3 --version) [OK]"
     else
         echo "  Python3  : Not installed [INFO]"
     fi
     echo ""
     echo "Status: EC2 Linux node verified and ready for Runway War Room deployment."
     echo "============================================================"
     EOF

     chmod +x runway_health.sh
     ./runway_health.sh
     ```
   - 📸 **Screenshot 6:** *Terminal output showing `chmod +x runway_health.sh` and the full execution output of `./runway_health.sh` (displaying OS, ~10 GB disk size, memory, and readiness status).*

---

## Question 4 (20 Points): Architectural Overview & Emerging Issues

### 4.1 Architectural Overview of the Question 3 Setup (5 Points)

In Question 3, the **Victoria’s Secret — Backstage Runway Director & War Room** application is deployed on a **single-node IaaS architecture** hosted on AWS EC2:

```mermaid
flowchart TB
    subgraph Users["Backstage Crew (Clients)"]
        SD["Show Director (Browser)"]
        WS["Wardrobe Stylist (Browser)"]
        PA["Production Assistant (Browser)"]
    end

    subgraph AWS["AWS Cloud — Single Region & Single Availability Zone"]
        SG["Security Group (Ports 22, 80/8001)"]
        subgraph EC2["Single EC2 Instance (t2.micro / t3.micro — Linux OS)"]
            FE["React + Vite Frontend"]
            BE["FastAPI Backend (Port 8001)"]
            MEM["In-Memory show_database\n(Angels, Wings, Segments, Looks)"]
            EBS["10 GB gp3 EBS Root Volume"]
        end
    end

    SD -->|HTTP| SG
    WS -->|HTTP| SG
    PA -->|HTTP| SG
    SG --> FE
    FE -->|REST /api/*| BE
    BE --> MEM
    EC2 --- EBS
```

**How it works:**
- All backstage users (Show Directors, Wardrobe Stylists, and Production Assistants) connect directly over HTTP to a single public IP address bound to one `t2.micro`/`t3.micro` Amazon EC2 Linux instance.
- That single instance lives inside **one AWS Region** and **one Availability Zone**, protected only by a basic Security Group.
- Both the presentation layer (React/Vite UI) and the application/data layer (FastAPI backend + in-memory `show_database` + 10 GB EBS root volume) share the same compute, memory, and network interface.

---

### 4.2 Three Potential / Emerging Issues & Detailed Explanations (15 Points)

#### Issue 1: Single Point of Failure (SPOF) & Lack of Redundancy
- **Problem Component:** Single EC2 instance (`t2.micro`/`t3.micro`) deployed in a single Availability Zone (AZ).
- **Why It Is a Problem:** Because there is only one virtual machine and zero redundant standbys, every component of the system (frontend, FastAPI API, and in-memory state) depends on that single host staying healthy. If the EC2 instance experiences a kernel panic, an unhandled Python process crash, an accidental OS reboot, underlying AWS host hardware degradation, or an Availability Zone power/network outage, **100% of the application becomes unavailable immediately**.
- **Impact on the Runway War Room:** During a live fashion show, if the War Room goes down even for 2–3 minutes, Show Directors cannot view the Live Cue Board, verify Pre-Flight Safety Checks (`dispatch-check`), or dispatch Angels to the runway—halting live show coordination.

#### Issue 2: Compute Bottleneck & Inability to Scale Under Concurrent Load
- **Problem Component:** Fixed, low-capacity single EC2 instance (`1–2 vCPU`, `1 GiB RAM`, burstable CPU credits) with no horizontal scaling.
- **Why It Is a Problem:** A `t2.micro`/`t3.micro` instance has strictly limited memory and CPU capacity. When traffic spikes—for example, during full dress rehearsals or the show finale when dozens of backstage crew members, stylists, and stagehands simultaneously refresh the Live Cue Board, filter Wings inventory, and trigger multi-entity `POST /api/looks/{id}/dispatch` transactions—the single FastAPI worker and OS run out of CPU credits or RAM. Without an Auto Scaling Group to add capacity, requests queue up, response times degrade exponentially, and the Linux OOM (Out-of-Memory) killer may terminate the backend process.
- **Impact on the Runway War Room:** Crew members experience frozen UI tables, `502 Bad Gateway` / `504 Gateway Timeout` errors, or failed dispatch actions right when backstage concurrency is highest.

#### Issue 3: High Latency & Network Congestion
- **Problem Component:** Single-instance request handling (no Load Balancer, no multi-node traffic distribution, single AZ network path).
- **Why It Is a Problem:** Latency is the time elapsed between a user action (e.g., clicking `DISPATCH`) and receiving the server's response. In a single-EC2 setup, **processing/queueing latency** spikes because one network interface and one CPU must serve static frontend bundles, authentication checks, and API calls sequentially under load. Furthermore, if any off-site production directors or remote broadcast teams connect from different geographic locations, all traffic funnels through a single unoptimized endpoint with no load distribution or edge routing.
- **Impact on the Runway War Room:** Live runway cues are time-critical to the second. High or unpredictable tail latency causes stale status badges (`Queued` vs. `Walking`, `Free` vs. `In Use`), increasing the risk of double-dispatching a WingsSet or missing a musical cue.

---

## Question 5 (20 Points): Proposed Three-Tier / Layer Architecture & Justification

### 5.1 Proposed Three-Tier / Layer Architecture Design (10 Points)

> **Case Study Scope Note:** Per the assignment instructions (*"You do not need to add storage for this case study"*), no external database or persistent storage service (such as RDS or S3) is added. Instead, the architecture separates responsibilities cleanly across **three logical tiers/layers**—**Presentation/Routing Tier**, **Application/Compute Tier**, and **Data/State Management Layer (In-Memory)**—deployed across **multiple Availability Zones** behind a **Load Balancer** with **Auto Scaling**.

```mermaid
flowchart TB
    Users["Backstage Crew & Remote Directors\n(HTTPS Clients)"]

    subgraph Tier1["Tier 1: Presentation & Routing Layer (Edge / Web Tier)"]
        ALB["Application Load Balancer (ALB)\n• HTTPS/HTTP Routing & Health Checks\n• Distributes traffic across AZs"]
    end

    subgraph AWS_Region["AWS Region (Multi-AZ High Availability)"]
        subgraph AZ1["Availability Zone A (e.g., us-east-1a)"]
            subgraph Tier2A["Tier 2: Application & Web Compute (ASG)"]
                EC2_A1["EC2 Instance A1\nReact UI + FastAPI"]
                EC2_A2["EC2 Instance A2 (Scaled Out)\nReact UI + FastAPI"]
            end
            subgraph Tier3A["Tier 3: Data / State Layer (In-Memory)"]
                MEM_A["In-Memory State\n(No External Storage per Case Study)"]
            end
        end

        subgraph AZ2["Availability Zone B (e.g., us-east-1b)"]
            subgraph Tier2B["Tier 2: Application & Web Compute (ASG)"]
                EC2_B1["EC2 Instance B1\nReact UI + FastAPI"]
                EC2_B2["EC2 Instance B2 (Scaled Out)\nReact UI + FastAPI"]
            end
            subgraph Tier3B["Tier 3: Data / State Layer (In-Memory)"]
                MEM_B["In-Memory State\n(No External Storage per Case Study)"]
            end
        end
    end

    Users -->|HTTPS| ALB
    ALB -->|Healthy Target Group| EC2_A1
    ALB -->|Healthy Target Group| EC2_A2
    ALB -->|Healthy Target Group| EC2_B1
    ALB -->|Healthy Target Group| EC2_B2
    EC2_A1 --- MEM_A
    EC2_A2 --- MEM_A
    EC2_B1 --- MEM_B
    EC2_B2 --- MEM_B
```

**Three-Tier / Layer Breakdown:**
1. **Tier 1 — Presentation & Routing Tier (Application Load Balancer + Web Layer):**
   - Acts as the single, highly available entry point for all clients. Terminates HTTPS/TLS, performs continuous health checks (`/api/angels` or `/health`), and routes requests evenly across healthy targets.
2. **Tier 2 — Application / Business Logic Tier (EC2 Auto Scaling Group across Multi-AZ):**
   - Runs the FastAPI backend (`dispatch-check`, `dispatch`, `complete`, CRUD endpoints) and serves the React UI across an **Auto Scaling Group (ASG)** spanning at least **two Availability Zones (AZ-A and AZ-B)**.
3. **Tier 3 — Data / State Management Layer (In-Memory `show_database`):**
   - Encapsulates the runtime state (`Angel`, `WingsSet`, `RunwaySegment`, `RunwayLook`, and `crew` auth records) in memory without introducing external storage, strictly adhering to the case study constraint (*no storage needed*).

---

### 5.2 Architectural Justification (10 Points)

#### a.i. How This Architecture Resolves the Three Issues from Question 4

| Issue from Q4 | How the Proposed Architecture Resolves It |
| :--- | :--- |
| **1. Single Point of Failure (SPOF)** | Eliminated by deploying multiple EC2 instances across **two or more Availability Zones** behind an **Application Load Balancer**. If an instance crashes or an entire AZ goes down, the ALB automatically stops routing to unhealthy targets and shifts all traffic to healthy instances in the surviving AZ. |
| **2. Compute Bottleneck & Inability to Scale** | Eliminated by placing the Application Tier inside an **Auto Scaling Group (ASG)**. When backstage concurrency spikes during rehearsals or finale cues, CloudWatch metrics (CPU utilization / ALB request count) trigger automatic scale-out to add EC2 instances; when the show ends, the ASG scales back in to control costs. |
| **3. High Latency & Network Congestion** | Eliminated by **load balancing** requests across multiple compute nodes so no single CPU/NIC becomes congested, reducing queueing latency and tail-latency spikes during concurrent `dispatch` operations. |

#### b. Explanation of Required Cloud Concepts

1. **Load Balancer (Application Load Balancer — ALB):**
   - An ALB operates at Layer 7 (HTTP/HTTPS) and distributes incoming requests across all registered, healthy EC2 instances in the Target Group. It prevents any single server from being overwhelmed, performs automated health checks (removing failed nodes within seconds), and provides a single stable DNS endpoint for the Runway War Room.
2. **Availability Zones (Multi-AZ Deployment):**
   - Availability Zones are physically isolated data centers within an AWS Region, each with independent power, cooling, and networking. By spreading EC2 instances across at least two AZs (e.g., `us-east-1a` and `us-east-1b`), the Runway War Room survives localized hardware, power, or fiber failures without interrupting the live show.
3. **Scaling Groups (AWS Auto Scaling Group — ASG):**
   - An ASG automatically adjusts the number of running EC2 instances based on real-time demand (e.g., Target Tracking policy at 60% CPU utilization or ALB RequestCountPerTarget). It guarantees **elasticity**: high capacity during peak show cues and minimal capacity (lower cost) during off-hours, while also automatically replacing any terminated or unhealthy instance to maintain minimum desired capacity.
4. **Redundancy:**
   - Redundancy means maintaining duplicate active components (`N+1` or active-active across AZs) so the system continues operating if any single component fails. With at least 2 instances across 2 AZs behind an ALB, a single instance failure causes zero downtime—ensuring continuous availability for Show Directors and Wardrobe Stylists.
5. **Latency:**
   - Latency is minimized in two ways: (1) **Queueing/processing latency** drops because concurrent requests are spread across multiple healthy EC2 instances rather than waiting in line on one `t2.micro` CPU, and (2) **connection/routing latency** stays predictable because the ALB continuously monitors target health and avoids slow or degraded instances.

---

## Question 6 (10 Points): Delete / Destroy All AWS Resources

After capturing all required screenshots for Question 3, **immediately destroy all created AWS resources** to avoid unexpected charges:

1. **Terminate the EC2 Instance:**
   - Go to **AWS Console** → **EC2** → **Instances**.
   - Select `vs-runway-war-room-ec2`.
   - Click **Instance state** → **Terminate (delete) instance** → Confirm **Terminate**.
2. **Verify EBS Volume & Associated Cleanup:**
   - Wait 1–2 minutes and refresh until **Instance state** reads **`Terminated`**.
   - Go to **Elastic Block Store** → **Volumes** and confirm the `10 GiB gp3` volume is deleted (root EBS volumes with *Delete on termination = Yes* are removed automatically).
   - *(Optional)* Under **Network & Security** → **Security Groups** and **Key Pairs**, delete the custom security group and key pair created for this lab.
3. **Capture Confirmation Screenshot:**
   - 📸 **Screenshot 7 (Question 6 Deliverable):** *EC2 Instances view showing `vs-runway-war-room-ec2` with **Instance state: `Terminated`** (and no other running instances).*
