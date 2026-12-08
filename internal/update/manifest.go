// Empty on purpose (1.8.3): see scripts/removed-files.txt.
//
// Up to 1.8.1 this file held the signed update manifest. 1.8.2 removed it, and
// a ZIP extracted over an older folder or checkout cannot delete a file, so the
// old copy stayed behind and stopped GobboNet building (its declarations clash
// with github.go's). The same path, empty, replaces that copy instead.

package update
