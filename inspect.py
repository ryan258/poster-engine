"""Check every decoded frame of the default Humpty Sutton poster."""
from pathlib import Path
from subprocess import check_output
from statistics import median
import sys
from PIL import Image, ImageChops, ImageStat
folder = Path(sys.argv[1])
for ext, count in [('mp4',120),('gif',80)]:
    file = str(folder / ('poster.'+ext))
    duration = check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',file])
    assert float(duration)==4
    raw = check_output(['ffmpeg','-v','error','-i',file,'-vf','scale=320:400','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','-'])
    assert len(raw)==count*320*400
    frames = [Image.frombytes('L',(320,400),raw[i:i+128000]) for i in range(0,len(raw),128000)]
    def mae(a,b):
        return ImageStat.Stat(ImageChops.difference(a,b)).mean[0]
    def title(f):
        return f.crop((0,0,320,116))
    steps = [mae(f,frames[i-1]) for i,f in enumerate(frames)]
    changes = [mae(title(f),title(frames[0])) for f in frames]
    contrast = min(ImageStat.Stat(title(f)).stddev[0] for f in frames)
    print(ext,count,'wrap / median / max',*[round(v,3) for v in (steps[0],median(steps),max(steps))],'title max change',round(max(changes),3),'min title stddev',round(contrast,2))
    assert 0 < steps[0] < 1.5*median(steps) and max(changes)<2 and contrast>70
    sheet=Image.new('L',(1200,count//10*150))
    for i,f in enumerate(frames):
        sheet.paste(f.resize((120,150)),(i%10*120,i//10*150))
    sheet.save(folder / (ext+'-frames.png'))
