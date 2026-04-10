# 🎓 ScholarBot – AI Scholarship Finder
### Powered by NVIDIA Nemotron-70B

A hackathon project that uses the **NVIDIA Nemotron** agent to match students with personalized scholarship opportunities based on their academic profile, background, and goals.

---

## 🚀 Quick Setup (2 minutes)

### 1. Get Your NVIDIA API Key
1. Go to [https://build.nvidia.com](https://build.nvidia.com)
2. Sign in / create an account
3. Click **"Get API Key"** at the top
4. Copy the key (starts with `nvapi-...`)

### 2. Set Your API Key
```bash
# In the scholarship-finder directory:
export NVIDIA_API_KEY=nvapi-YOUR_KEY_HERE
```

Or create a `.env` file (requires dotenv package):
```
NVIDIA_API_KEY=nvapi-YOUR_KEY_HERE
```

### 3. Install & Run
```bash
npm install
npm start
```

### 4. Open in Browser
```
http://localhost:3000
```

---

## 🏗️ Tech Stack

| Layer | Tech |
|-------|------|
| **AI Model** | NVIDIA Nemotron-70B (Llama 3.1 based) |
| **Backend** | Node.js + Express |
| **Frontend** | Vanilla HTML / CSS / JS |
| **API** | NVIDIA NIM API (`integrate.api.nvidia.com`) |

---

## 🎯 How It Works

```
Student fills form → Backend sends profile to Nemotron → 
AI returns JSON list of scholarships → Frontend renders cards
```

1. Student enters their **GPA, major, background, ethnicity, financial need**, etc.
2. Backend sends a structured prompt to **Nemotron-70B**
3. The model returns 8–12 scholarships in **structured JSON**
4. Frontend displays cards sorted by **match score** with apply links

---

## 📂 Project Structure

```
scholarship-finder/
├── server.js          # Express API server
├── package.json
├── .env.example       # API key template
└── public/
    ├── index.html     # Main UI
    ├── style.css      # Premium dark UI
    └── app.js         # Frontend logic
```

---

## 🔑 Environment Variables

| Variable | Description |
|----------|-------------|
| `NVIDIA_API_KEY` | Your NVIDIA NIM API key (required) |
| `PORT` | Server port (default: 3000) |

---

Built at **NVIDIA Hackathon 2026** · Model: `nvidia/llama-3.1-nemotron-70b-instruct`
