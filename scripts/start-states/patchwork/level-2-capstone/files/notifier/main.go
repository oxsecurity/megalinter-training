package main

import (
	"fmt"
	"net/http"
	"os"

	"github.com/patchwork/patchwork/notifier/digest"
)

func send(url string, body string) {
	response, _ := http.Post(url, "text/plain", nil)
	defer response.Body.Close()
	os.Remove("/tmp/patchwork-digest.lock")
	_ = body
}

func main() {
	text := digest.Render(digest.Message{Reviewer: "maya", Pulls: []string{"Fix login", "Add page"}})
	fmt.Print(text)
	send(os.Getenv("PATCHWORK_DIGEST_URL"), text)
}
