#!/usr/bin/env python3
"""dmg-window.py FOLDER VOLUME APP : write FOLDER/.DS_Store, the disk image's
window: its size, its background picture and where the icon sits.

Needs: pip install ds_store mac_alias
"""
import datetime
import sys

from ds_store import DSStore
from mac_alias import Alias, TargetInfo, VolumeInfo
from mac_alias.alias import ALIAS_HFS_VOLUME_SIGNATURE, ALIAS_FIXED_DISK, ALIAS_KIND_FILE

folder, volume, app = sys.argv[1:4]
when = datetime.datetime(2026, 12, 22, tzinfo=datetime.timezone.utc)
picture = 'background.tiff'
alias = Alias(
    volume=VolumeInfo(volume, when, ALIAS_HFS_VOLUME_SIGNATURE, ALIAS_FIXED_DISK, 0, b'\0\0', posix_path='/Volumes/' + volume),
    target=TargetInfo(ALIAS_KIND_FILE, picture, 0, 0, when, b'\0\0\0\0', b'\0\0\0\0', folder_name='.background',
                      carbon_path=volume + ':.background:' + picture, posix_path='/.background/' + picture))
with DSStore.open(folder + '/.DS_Store', 'w+') as d:
    d['.']['vSrn'] = ('long', 1)
    d['.']['bwsp'] = {'ShowStatusBar': False, 'ShowSidebar': False, 'ShowPathbar': False, 'ShowToolbar': False, 'ShowTabView': False,
                      'ContainerShowSidebar': False, 'PreviewPaneVisibility': False, 'SidebarWidth': 0,
                      'WindowBounds': '{{240, 200}, {640, 448}}'}
    d['.']['icvl'] = ('type', 'icnv')
    d['.']['icvp'] = {'viewOptionsVersion': 1, 'backgroundType': 2, 'backgroundImageAlias': alias.to_bytes(),
                      'backgroundColorRed': 0.051, 'backgroundColorGreen': 0.055, 'backgroundColorBlue': 0.071,
                      'iconSize': 128.0, 'textSize': 13.0, 'gridSpacing': 100.0, 'gridOffsetX': 0.0, 'gridOffsetY': 0.0,
                      'arrangeBy': 'none', 'labelOnBottom': True, 'showIconPreview': True, 'showItemInfo': False}
    d[app]['Iloc'] = (168, 196)
    d['.background']['Iloc'] = (168, 900)
