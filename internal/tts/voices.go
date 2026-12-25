package tts

import (
	"sort"
	"strings"
)

// Voice is one of Kokoro's voices, for the CONFIG and character choices.
type Voice struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Language string `json:"language"`
	Lang     string `json:"lang"` // what the phonemiser is told
	Gender   string `json:"gender"`
}

// The first letter of a voice's name is its language, the second its
// gender (Kokoro's VOICES.md). Japanese (j) and Mandarin (z) are left out:
// kokoro-onnx reads them through espeak-ng, which says them badly, and
// they need extra packages to sound right.
var voiceLangs = map[byte][2]string{
	'a': {"American English", "en-us"},
	'b': {"British English", "en-gb"},
	'e': {"Spanish", "es"},
	'f': {"French", "fr-fr"},
	'h': {"Hindi", "hi"},
	'i': {"Italian", "it"},
	'p': {"Brazilian Portuguese", "pt-br"},
}

// DefaultVoice is the voice when none is chosen: Kokoro's best rated.
const DefaultVoice = "af_heart"

// VoiceOf describes a voice by its id, or false when GobboNet does not
// offer it.
func VoiceOf(id string) (Voice, bool) {
	if len(id) < 4 || id[2] != '_' {
		return Voice{}, false
	}
	lang, ok := voiceLangs[id[0]]
	if !ok {
		return Voice{}, false
	}
	gender := ""
	switch id[1] {
	case 'f':
		gender = "female"
	case 'm':
		gender = "male"
	default:
		return Voice{}, false
	}
	for _, r := range id[3:] {
		if !(r >= 'a' && r <= 'z') {
			return Voice{}, false
		}
	}
	name := strings.ToUpper(id[3:4]) + id[4:]
	return Voice{ID: id, Name: name, Language: lang[0], Lang: lang[1], Gender: gender}, true
}

// Voices are the ones the model has that GobboNet offers, by language and
// then name, American English first.
func Voices(ids []string) []Voice {
	var out []Voice
	for _, id := range ids {
		if v, ok := VoiceOf(id); ok {
			out = append(out, v)
		}
	}
	order := "abefhip"
	sort.SliceStable(out, func(i, j int) bool {
		a, b := strings.IndexByte(order, out[i].ID[0]), strings.IndexByte(order, out[j].ID[0])
		if a != b {
			return a < b
		}
		return out[i].ID < out[j].ID
	})
	return out
}

// knownVoices are the voices in voices-v1.0.bin, so the choice can be shown
// before Kokoro first starts; the worker's own list replaces it after.
var knownVoices = []string{
	"af_alloy", "af_aoede", "af_bella", "af_heart", "af_jessica", "af_kore", "af_nicole", "af_nova", "af_river", "af_sarah", "af_sky",
	"am_adam", "am_echo", "am_eric", "am_fenrir", "am_liam", "am_michael", "am_onyx", "am_puck", "am_santa",
	"bf_alice", "bf_emma", "bf_isabella", "bf_lily", "bm_daniel", "bm_fable", "bm_george", "bm_lewis",
	"ef_dora", "em_alex", "em_santa", "ff_siwis", "hf_alpha", "hf_beta", "hm_omega", "hm_psi",
	"if_sara", "im_nicola", "pf_dora", "pm_alex", "pm_santa",
	"jf_alpha", "jf_gongitsune", "jf_nezumi", "jf_tebukuro", "jm_kumo",
	"zf_xiaobei", "zf_xiaoni", "zf_xiaoxiao", "zf_xiaoyi", "zm_yunjian", "zm_yunxi", "zm_yunxia", "zm_yunyang",
}
