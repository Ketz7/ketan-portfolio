// components/ascii/code.js
// The "source" each piece pretends to be, typed out in its panel. Edit freely: it's just text.

export const FOREST_CODE = `from nordic import fjord, spruce, cabin
from paint import gouache, canvas

FPS = 30
PALETTE = ["turquoise", "peach", "mauve", "falu red"]

def blue_hour(t):
    sky = gouache.sky(sun=0.64, clouds=streaks(t))
    land = fjord(peaks=2, snow="pink") + spruce.grove(shadow="long")
    walker = traveller(t, coat="long", cigarette=True)
    smoke = column(walker.ember, rise=t, wind=breeze(t))
    art = canvas(sky + land + cabin() + walker + smoke)
    return art.reveal(ascii, under=cursor)`
