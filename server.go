package main

import (
	"bufio"
	"bytes"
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

		if strings.Contains(key, "KEY") || strings.Contains(key, "PASS") {
			log.Printf("Loaded ENV: %s=*****", key)
		} else {
			log.Printf("Loaded ENV: %s=%s", key, value)
		}
	}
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

	// Fetch environment
	apiKey := os.Getenv("API_KEY")
	appUser := os.Getenv("APP_USER")
	appPass := os.Getenv("APP_PASS")
	appUsers := os.Getenv("APP_USERS") // Multi-user support: "user:pass,user2:pass2"

	envScript := fmt.Sprintf(`
    <script>
      window.process = {
        env: {
          API_KEY: "%s",
          APP_USER: "%s",
          APP_PASS: "%s",
          APP_USERS: "%s"
        }
      };
    </script>
    `, apiKey, appUser, appPass, appUsers)

	output := bytes.Replace(htmlData, []byte("<!--ENV_INJECTION_POINT-->"), []byte(envScript), 1)

	w.Header().Set("Content-Type", "text/html")
	w.Write(output)
}
