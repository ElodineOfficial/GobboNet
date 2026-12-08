// Empty on purpose (1.8.3): see scripts/removed-files.txt.
//
// Up to 1.8.1 this file tested stamp.go, which 1.8.2 removed. A ZIP extracted
// over an older folder or checkout cannot delete a file, so the old copy
// stayed behind and stopped the tests building. The same path, empty,
// replaces that copy instead.

package update_test
