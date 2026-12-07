// Package catalogthumb resolves pre-generated display images for public catalogue cards.
package catalogthumb

import (
	"encoding/json"
	"net/url"
	"os"
	"path"
	"regexp"
	"strings"
	"sync"
	"time"
)

type entry struct {
	File  string `json:"file"`
	Stamp struct {
		Size  int64 `json:"size"`
		Mtime int64 `json:"mtime,string"`
	} `json:"stamp"`
}

var cache struct {
	sync.Mutex
	next     time.Time
	modified time.Time
	entries  map[string]entry
}
var validName = regexp.MustCompile("^[0-9a-f]{64}\\.webp$")

// URL falls back to the original for external, stale, or unsupported assets.
func URL(src, host string) string {
	if src == "" {
		return src
	}
	u, err := url.Parse(src)
	if err != nil || (u.Host != "" && u.Host != host) || u.RawQuery != "" || u.Fragment != "" {
		return src
	}
	key := path.Clean("/" + u.Path)
	if !strings.HasPrefix(key, "/uploads/") {
		return src
	}
	cache.Lock()
	now := time.Now()
	if !now.Before(cache.next) {
		cache.next = now.Add(5 * time.Second)
		const location = "ledger-cache/thumbnails.json"
		if st, err := os.Stat(location); err != nil {
			cache.entries = nil
			cache.modified = time.Time{}
		} else if !st.ModTime().Equal(cache.modified) {
			var entries map[string]entry
			if data, err := os.ReadFile(location); err == nil && json.Unmarshal(data, &entries) == nil {
				cache.entries, cache.modified = entries, st.ModTime()
			}
		}
	}
	e := cache.entries[key]
	cache.Unlock()
	if !validName.MatchString(e.File) {
		return src
	}
	info, err := os.Stat(key[1:])
	if err != nil {
		return src
	}
	if info.Size() != e.Stamp.Size || info.ModTime().UnixNano() != e.Stamp.Mtime {
		return src
	}
	if _, err := os.Stat("uploads/ledger-thumbs/" + e.File); err != nil {
		return src
	}
	return "/uploads/ledger-thumbs/" + e.File
}
