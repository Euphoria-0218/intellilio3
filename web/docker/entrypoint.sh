#!/bin/bash



# if you are using windows, you may need to convert the file to unix format
# you can use the Ubuntu terminal to convert this file to unix format
# otherwise, you may get the error after running the docker container

# sudo apt-get install dos2unix
# dos2unix entrypoint.sh


set -e

export NEXT_PUBLIC_BASE_CONSOLE_URL=${BASE_CONSOLE_URL}
export NEXT_PUBLIC_CAS_SERVICE_URL=${CAS_SERVICE_URL}
export NEXT_PUBLIC_CAS_SERVER=${CAS_SERVER}

pm2 start ./pm2.json --no-daemon
