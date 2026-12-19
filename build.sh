#/bin/bash
ffmpeg -f lavfi -i testsrc=duration=30:size=360x240:rate=30 -c:v libx264 -pix_fmt yuv420p public/media/placeholder.mp4

ffmpeg -f lavfi -i sine=frequency=440:duration=30 -c:a libmp3lame -b:a 128k public/media/placeholder.mp3
