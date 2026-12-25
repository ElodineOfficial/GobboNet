#!/usr/bin/env python3
"""plist.py app|setup VERSION BUILD > Info.plist"""
import plistlib
import sys

kind, version, build = sys.argv[1:4]
p = {
    'CFBundleInfoDictionaryVersion': '6.0', 'CFBundleDevelopmentRegion': 'en', 'CFBundlePackageType': 'APPL',
    'CFBundleShortVersionString': version, 'CFBundleVersion': version, 'GobboNetBuild': build,
    'CFBundleIconFile': 'GobboNet', 'LSMinimumSystemVersion': '13.3', 'NSHighResolutionCapable': True,
    'NSPrincipalClass': 'NSApplication', 'CFBundleSupportedPlatforms': ['MacOSX'],
    'NSHumanReadableCopyright': 'Elodine / GoblinCorps. AGPL-3.0.',
    # The pages in the windows come from the program itself, over http on this Mac.
    'NSAppTransportSecurity': {'NSAllowsLocalNetworking': True, 'NSAllowsArbitraryLoadsInWebContent': True},
}
if kind == 'app':
    p |= {'CFBundleName': 'GobboNet', 'CFBundleDisplayName': 'GobboNet', 'CFBundleExecutable': 'GobboNet',
          'CFBundleIdentifier': 'com.goblincorps.gobbonet', 'LSApplicationCategoryType': 'public.app-category.productivity',
          'NSLocalNetworkUsageDescription': 'Lets your phone and other devices at home open the chat, if you allow it.'}
else:
    p |= {'CFBundleName': 'GobboNet Setup', 'CFBundleDisplayName': 'Install GobboNet', 'CFBundleExecutable': 'Setup',
          'CFBundleIdentifier': 'com.goblincorps.gobbonet.setup', 'LSApplicationCategoryType': 'public.app-category.utilities'}
sys.stdout.buffer.write(plistlib.dumps(p))
