from PIL import Image
import numpy as np
from pathlib import Path
root=Path(__file__).parent
logo=Image.open(root/'wordmark.webp').convert('RGBA')
logo=logo.crop(logo.getbbox())
cap_mark=logo.copy()
cap_mark.thumbnail((256,256),Image.Resampling.LANCZOS)
cap_mark.save(root/'cap-mark.png',optimize=True)
logo.thumbnail((172,172),Image.Resampling.LANCZOS)
logo=logo.resize((logo.width, round(logo.height*1.45)),Image.Resampling.LANCZOS)
rng=np.random.default_rng(1213)
grain=np.rint(rng.normal(0,1.6,(768,1024)))
for name,color in [('burnt-orange',(177,72,24)),('burgundy',(88,35,49)),('black',(32,31,34))]:
    rgb=np.clip(np.array(color)[None,None,:]+grain[:,:,None],0,255).astype('uint8')
    image=Image.fromarray(rgb,'RGB').convert('RGBA')
    image.alpha_composite(logo,(256-logo.width//2,225-logo.height//2))
    image.convert('RGB').save(root/f'{name}.jpg',quality=91,optimize=True)
