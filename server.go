package main

import (
	"bufio"
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
)

func loadEnv() {
	file, err := os.Open(".env")
	if err != nil {
		log.Println("No .env found")
		return
	}
	defer file.Close()

	log.Println("Loading configuration from .env...")
	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) != 2 {
			continue
		}
		key := strings.TrimSpace(parts[0])
		value := strings.TrimSpace(parts[1])
		value = strings.Trim(value, `"'`)

		os.Setenv(key, value)
	}
	log.Println("Configuration loaded from .env")
}

func main() {
	loadEnv()

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		path := r.URL.Path

		if path == "/app.js" {
			data, err := os.ReadFile("app.js")
			if err != nil {
				http.Error(w, "app.js not found", http.StatusNotFound)
				return
			}
			w.Header().Set("Content-Type", "application/javascript")
			w.Header().Set("Cache-Control", "no-store, no-cache, must-revalidate")
			w.Write(data)
			return
		}

		if path != "/" && path != "/index.html" {
			if _, err := os.Stat("." + path); err == nil {
				http.ServeFile(w, r, "."+path)
				return
			}
		}

		serveIndexWithEnv(w)
	})

	log.Printf("Server starting on http://localhost:%s", port)
	log.Fatal(http.ListenAndServe(":"+port, nil))
}

func serveIndexWithEnv(w http.ResponseWriter) {
	htmlData, err := os.ReadFile("index.html")
	if err != nil {
		http.Error(w, "index.html not found", http.StatusInternalServerError)
		return
	}

	// Support both API_KEY and GEMINI_API_KEY in .env
	apiKey := os.Getenv("API_KEY")
	if apiKey == "" {
		apiKey = os.Getenv("GEMINI_API_KEY")
	}

	envPayload := map[string]string{
		"API_KEY":        apiKey,
		"GEMINI_API_KEY": apiKey,
		"GEMINI_MODEL":   os.Getenv("GEMINI_MODEL"),
		"APP_USER":       os.Getenv("APP_USER"),
		"APP_PASS":       os.Getenv("APP_PASS"),
		"APP_USERS":      os.Getenv("APP_USERS"),
	}

	jsonBytes, err := json.Marshal(envPayload)
	if err != nil {
		http.Error(w, "failed to encode environment", http.StatusInternalServerError)
		return
	}

	envScript := fmt.Sprintf(`
    <script>
      window.process = {
        env: %s
      };
    </script>
    `, string(jsonBytes))

	output := bytes.Replace(htmlData, []byte("<!--ENV_INJECTION_POINT-->"), []byte(envScript), 1)

	w.Header().Set("Content-Type", "text/html")
	w.Header().Set("Cache-Control", "no-store, no-cache, must-revalidate")
	w.Write(output)
}
