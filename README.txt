SARA AI WEB APP - SETUP

1. Install Python 3.10 or newer.
2. Open a terminal in this folder.
3. Install packages:
   pip install -r requirements.txt
4. Copy .env.example to a new file named .env.
5. Put your OpenAI API key in .env:
   OPENAI_API_KEY=your_real_key
6. Start the server:
   uvicorn main:app --host 0.0.0.0 --port 8000
7. Open http://127.0.0.1:8000 in your browser.

IMPORTANT:
- Keep .env private. Never upload it to GitHub.
- Voice recognition support depends on the browser/device.
- The browser must remain open and microphone permission must be granted.
- This web app does not provide reliable background wake-word listening while the screen is off.
