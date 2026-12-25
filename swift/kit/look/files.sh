#!/bin/bash
# bash files.sh <the simulator's id>: puts Contract.pdf in On My iPhone, which is empty in a new simulator, so a test can pick it in Files.
# Build with INFOPLIST_KEY_UIFileSharingEnabled=YES and INFOPLIST_KEY_LSSupportsOpeningDocumentsInPlace=YES, after compile's first word in film.sh.
for plist in "$HOME/Library/Developer/CoreSimulator/Devices/$1/data/Containers/Shared/AppGroup"/*/.com.apple.mobile_container_manager.metadata.plist; do
  [[ $(plutil -extract MCMMetadataIdentifier raw "$plist" 2>/dev/null) == *FileProvider.LocalStorage* ]] || continue
  place="$(dirname "$plist")/File Provider Storage"; mkdir -p "$place"; head -c 5000 /dev/zero > "$place/Contract.pdf"; echo "$place"
done
