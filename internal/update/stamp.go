// Empty on purpose (1.8.3): see scripts/removed-files.txt.
//
// Up to 1.8.1 this file checked the stamp inside a signed update. 1.8.2
// removed it, and a ZIP extracted over an older folder or checkout cannot
// delete a file, so the old copy stayed behind and stopped GobboNet building.
// The same path, empty, replaces that copy instead.

package update
