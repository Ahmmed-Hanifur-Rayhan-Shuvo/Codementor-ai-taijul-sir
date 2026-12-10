# backend/app/policy.py

PRIVACY_POLICY = {
    "version": "1.0.0",
    "title": "Privacy Policy",
    "last_updated": "2026-12-07",
    "sections": [
        {
            "heading": "Data Collection",
            "content": "We collect only the code you paste for analysis. We do not store your code permanently unless you explicitly save it."
        },
        {
            "heading": "Data Usage",
            "content": "Your code is sent to a third-party LLM provider (Groq) for analysis. We do not use your code to train models."
        },
        {
            "heading": "Data Retention",
            "content": "Analysis results are kept in memory only during your session. No database persistence by default."
        },
        {
            "heading": "Third-Party Services",
            "content": "We use Groq API. Please review their privacy policies for how they handle requests."
        }
    ]
}

TERMS_OF_SERVICE = {
    "version": "1.0.0",
    "title": "Terms of Service",
    "last_updated": "2026-12-07",
    "sections": [
        {
            "heading": "Acceptable Use",
            "content": "You may use this tool only for lawful code analysis. Do not submit malicious, illegal, or harmful code."
        },
        {
            "heading": "No Warranty",
            "content": "This tool is provided 'as is'. AI analysis may be incorrect. Always verify suggestions before applying them."
        },
        {
            "heading": "Limitation of Liability",
            "content": "We are not responsible for any damages arising from the use of this tool or its AI-generated suggestions."
        }
    ]
}

CODE_POLICY = {
    "version": "1.0.0",
    "title": "Code Analysis Policy",
    "last_updated": "2026-12-07",
    "rules": [
        {
            "id": "no_malware",
            "description": "Code that is clearly malicious (e.g., ransomware, keyloggers) will be refused.",
            "blocked": True
        },
        {
            "id": "no_exploit_generation",
            "description": "Requests to generate working exploits for real targets will be refused.",
            "blocked": True
        },
        {
            "id": "max_size",
            "description": "Code submissions are limited to 50,000 characters.",
            "blocked": False
        },
        {
            "id": "allowed_languages",
            "description": "Python, JavaScript, TypeScript, Java, C++, Go, Rust, and more are supported.",
            "blocked": False
        }
    ]
}