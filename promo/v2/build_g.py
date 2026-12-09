"""数字门宣传片合成：每个镜头 1080×1920/30fps 编码 → 拼接 → 响度统一 → 两遍编码压到 10MB 以内"""
import json,os,subprocess,sys
OUT='/tmp/promo_g'
ORDER=[('g_hook',.2,3.2),('g_title',.3,2.0),('g_gates',.2,5.0),('g_obst',.2,4.4),('g_worlds',.1,3.0),('g_boss',.2,4.6),('g_stack',.2,3.0),('g_map',.2,1.6),('g_end',0,3.2)]
def run(c):
  r=subprocess.run(c,shell=True,capture_output=True,text=True)
  if r.returncode:print(r.stderr[-1500:]);sys.exit(1)
def scene(name,st,dur):
  d=f'{OUT}/{name}';m=json.load(open(f'{d}/meta.json'));off=max(0,m['v0']-m['a0'])
  tmp=f'{OUT}/{name}.tmp.mp4';dst=f'{OUT}/{name}.mp4'
  run(f"ffmpeg -y -loglevel error -f concat -safe 0 -i {d}/list.txt -ss {off+st:.3f} -i {d}/audio.webm -map 0:v -map 1:a -vf \"trim=start={st},setpts=PTS-STARTPTS,fps=30,scale=1080:1920:flags=lanczos,format=yuv420p,fade=t=in:st=0:d=0.08\" -af \"apad,atrim=0:{dur},aresample=48000,afade=t=in:d=0.05,afade=t=out:st={dur-0.06}:d=0.06\" -t {dur} -c:v libx264 -preset veryfast -crf 16 -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 {tmp}")
  os.replace(tmp,dst)
for n,st,dur in ORDER:scene(n,st,dur);print('scene',n)
open(f'{OUT}/concat.txt','w').write('\n'.join(f"file '{OUT}/{n}.mp4'" for n,_,_ in ORDER))
run(f"ffmpeg -y -loglevel error -f concat -safe 0 -i {OUT}/concat.txt -c copy {OUT}/joined.mp4")
run(f"ffmpeg -y -loglevel error -i {OUT}/joined.mp4 -vn -af loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000 -c:a aac -b:a 128k {OUT}/a.m4a")
total=sum(d for _,_,d in ORDER);target_kbps=int(9.4*8*1024/total)-130   # 留余量：总 9.4MB，音频 128k
run(f"cd {OUT} && ffmpeg -y -loglevel error -i joined.mp4 -an -c:v libx264 -preset slow -b:v {target_kbps}k -maxrate {int(target_kbps*1.6)}k -bufsize {target_kbps*2}k -pass 1 -f mp4 /dev/null")
run(f"cd {OUT} && ffmpeg -y -loglevel error -i joined.mp4 -i a.m4a -map 0:v -map 1:a -c:v libx264 -preset slow -b:v {target_kbps}k -maxrate {int(target_kbps*1.6)}k -bufsize {target_kbps*2}k -pass 2 -c:a copy -movflags +faststart final.tmp.mp4")
os.replace(f'{OUT}/final.tmp.mp4',f'{OUT}/final.mp4');print('final',total,'s',os.path.getsize(f'{OUT}/final.mp4')/1024/1024,'MB',target_kbps,'kbps')
