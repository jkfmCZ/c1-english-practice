# C1 English Master 🇬🇧

**C1 English Master** is a lightweight application designed to help users practice English exercises at the C1 (Advanced) level. The backend is built with **Go (Golang)** and leverages **Google Gemini AI** to validate answers and provide intelligent feedback.

## ✨ Features

* **C1 Level Practice:** Targeted exercises for advanced English learners.
* **AI-Powered Feedback:** Uses Google Gemini to correct answers, explain mistakes, and suggest improvements.
* **Lightweight Backend:** Fast and efficient server written in Go.
* **Simple Authentication:** Zero-database setup using environment variables for user management.

## 🚀 Getting Started

### Prerequisites

* **Go** (version 1.20 or higher recommended)
* **Google Gemini API Key** (Get one from Google AI Studio)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/your-username/c1-english-master.git](https://github.com/your-username/c1-english-master.git)
    cd c1-english-master
    ```

2.  **Install dependencies:**
    ```bash
    go mod download
    ```

3.  **Configuration (.env):**
    Create a `.env` file in the root directory. You need to configure the AI API key and the user accounts here.

    > **Note:** This project uses a simplified, stateless authentication system (no database required). Users are defined directly in the environment variables.

    **Example `.env` content:**
    ```env
    # Server Configuration
    PORT=8080

    # Google Gemini AI Configuration
    GEMINI_API_KEY=your_actual_gemini_api_key_here

    # Authentication (Format -> username:password)
    # You can change this to whatever credentials you prefer.
    APP_USERS=user:heslo
    ```

4.  **Run the application:**
    ```bash
    go run main.go
    ```

5.  **Access the app:**
    Open your browser and navigate to `http://localhost:8080`.

## 🛠️ Tech Stack

* **Language:** Go (Golang)
* **AI Engine:** Google Gemini API
* **Architecture:** Monolithic with simple HTTP handlers
* **Database:** None (Stateless/In-memory config)

## 📝 Usage

1.  Log in using the credentials defined in your `.env` file (e.g., `user` / `heslo`).
2.  Select a C1 test or exercise.
3.  Submit your answers.
4.  The system will send your input to Gemini AI, which will evaluate your grammar, vocabulary, and context, providing instant feedback.

## ⚠️ Disclaimer

This project is intended for educational purposes and personal practice. The authentication system is designed for simplicity and ease of deployment; it does not use a persistent database or advanced security hashing, making it suitable for private or controlled environments only.