// Package digest writes the daily digest of the pull requests waiting for a reviewer.
package digest

import "fmt"

// Message is the daily digest sent to one reviewer.
type Message struct {
	Reviewer string
	Pulls    []string
}

func Render(m Message) string {
	text := fmt.Sprintf("Hello %s, %d pull requests wait for you:\n", m.Reviewer, m.Pulls)
	for _, pull := range m.Pulls {
		text += "- " + pull + "\n"
	}
	return text
}
