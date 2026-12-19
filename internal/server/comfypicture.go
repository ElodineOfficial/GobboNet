package server

// Pictures from ComfyUI for the chat (1.8.4, step 2), made by
// internal/comfy (picture.go):
//
//	POST   /comfy/picture           {prompt, negative}: start one picture;
//	                                answers {id, state, ...} at once
//	GET    /comfy/picture?id=…      how that picture is coming along
//	GET    /comfy/picture/image?id=…  the finished picture's bytes
//	DELETE /comfy/picture?id=…      stop it, or forget it once the page
//	                                has kept it in the chat
//
// Making a picture is for every signed-in device, as a reply is: a phone
// asks the PC, and only the PC talks to ComfyUI. Every route refuses a page
// on another site (sameOriginStrict).

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"regexp"
	"strconv"

	"github.com/ElodineOfficial/GobboNet/internal/comfy"
	"github.com/ElodineOfficial/GobboNet/internal/httpx"
	"github.com/ElodineOfficial/GobboNet/internal/supervisor"
)

const maxPictureBody = 64 << 10

var pictureIDPattern = regexp.MustCompile(`^[0-9a-f]{16}$`)

// comfyPictureHost lends a picture where ComfyUI is, and holds GobboNet's
// own ComfyUI up while the picture is made.
func (s *Server) comfyPictureHost() comfy.PictureHost {
	set := s.comfy.Settings()
	host := comfy.PictureHost{
		Address: func(ctx context.Context) (string, error) {
			return s.comfyAddress(ctx, set)
		},
		MakeRoom: s.comfyMakeRoom(set),
	}
	if set.Mode == comfy.ModeGobboNet {
		if r := s.comfyRunner(); r != nil {
			host.Hold = r.Hold
			st := r.Status()
			host.Starts = st.State != supervisor.ComfyRunning && st.State != supervisor.ComfyExternal
		}
	}
	return host
}

func (s *Server) comfyPicture(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodPost:
		if !sameOriginStrict(r, true) {
			httpx.Error(w, r, http.StatusForbidden, comfyNotOurPage)
			return
		}
		var req comfy.PictureRequest
		body, err := io.ReadAll(io.LimitReader(r.Body, maxPictureBody+1))
		if err != nil || len(body) > maxPictureBody || json.Unmarshal(body, &req) != nil {
			httpx.Error(w, r, http.StatusBadRequest, "Send {\"prompt\": \"what the picture shows\"}.")
			return
		}
		if st := s.comfy.Status(); !st.Usable {
			// Switched off, not set up, or a workflow that cannot be used.
			httpx.Error(w, r, http.StatusConflict, st.Detail)
			return
		}
		job, err := s.comfy.StartPicture(req, s.comfyPictureHost())
		if err != nil {
			code := http.StatusBadRequest
			if errors.Is(err, comfy.ErrTooManyPictures) {
				code = http.StatusTooManyRequests
			}
			httpx.Error(w, r, code, err.Error())
			return
		}
		httpx.WriteJSON(w, r, http.StatusAccepted, job)
	case http.MethodGet, http.MethodHead:
		if !sameOriginStrict(r, false) {
			httpx.Error(w, r, http.StatusForbidden, comfyNotOurPage)
			return
		}
		id, ok := pictureID(w, r)
		if !ok {
			return
		}
		job, found := s.comfy.Picture(id)
		if !found {
			httpx.Error(w, r, http.StatusNotFound, "GobboNet has no such picture. It may have restarted, or the picture was already kept in the chat.")
			return
		}
		httpx.WriteJSON(w, r, http.StatusOK, job)
	case http.MethodDelete:
		if !sameOriginStrict(r, true) {
			httpx.Error(w, r, http.StatusForbidden, comfyNotOurPage)
			return
		}
		id, ok := pictureID(w, r)
		if !ok {
			return
		}
		if !s.comfy.CancelPicture(id) {
			httpx.Error(w, r, http.StatusNotFound, "GobboNet has no such picture.")
			return
		}
		w.WriteHeader(http.StatusNoContent)
	default:
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET, POST or DELETE")
	}
}

func (s *Server) comfyPictureImage(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		httpx.Error(w, r, http.StatusMethodNotAllowed, "GET only")
		return
	}
	if !sameOriginStrict(r, false) {
		httpx.Error(w, r, http.StatusForbidden, comfyNotOurPage)
		return
	}
	id, ok := pictureID(w, r)
	if !ok {
		return
	}
	data, mime, found := s.comfy.PictureData(id)
	if !found {
		httpx.Error(w, r, http.StatusNotFound, "That picture is not ready, or was already kept in the chat.")
		return
	}
	h := w.Header()
	h.Set("Content-Type", mime)
	h.Set("Content-Length", strconv.Itoa(len(data)))
	h.Set("Cache-Control", "no-store")
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Content-Security-Policy", "default-src 'none'; sandbox")
	w.WriteHeader(http.StatusOK)
	if r.Method != http.MethodHead {
		_, _ = w.Write(data)
	}
}

func pictureID(w http.ResponseWriter, r *http.Request) (string, bool) {
	id := r.URL.Query().Get("id")
	if !pictureIDPattern.MatchString(id) {
		httpx.Error(w, r, http.StatusBadRequest, "No such picture.")
		return "", false
	}
	return id, true
}
