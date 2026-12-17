"""Generate the offline sign faces with fonttools[woff]. See docs/街景校对.md."""
from base64 import b64encode
from io import BytesIO
from pathlib import Path
import json
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

here = Path(__file__).resolve().parent
root = here.parents[1]
alphabet = set((here / 'signs.txt').read_text().rstrip('\n'))
result = {}


def face(name, source, wanted):
    font = TTFont(source)
    chars = set(map(chr, font.getBestCmap())) & wanted
    options = subset.Options()
    options.hinting = False
    options.layout_features = ['kern', 'liga', 'locl']
    tool = subset.Subsetter(options)
    tool.populate(text=''.join(sorted(chars)))
    tool.subset(font)
    # Use independent names for modified font files. Retain the notices.
    names = font['name']
    for record in names.names:
        value = {1: name, 2: 'Regular', 3: name + '-1', 4: name, 6: name,
                 16: name, 17: 'Regular'}.get(record.nameID)
        if value:
            record.string = value.encode(record.getEncoding())
    if 'CFF ' in font:
        cff = font['CFF '].cff
        cff.fontNames[0] = name
        cff[0].FamilyName = cff[0].FullName = name
    output = BytesIO()
    font.flavor = 'woff2'
    font.save(output)
    output.seek(0)
    assert set(map(chr, TTFont(output).getBestCmap())) == chars
    result[name] = b64encode(output.getvalue()).decode()
    print(name, len(chars), len(output.getvalue()))
    return wanted - chars


missing = face('CampusSans', sys.argv[1], alphabet)
brush = set('规格严格功夫到家爱国求是团结奋进哈工大精神哈尔滨工业大学校训石揭幕威海建校校区主楼竣工星落成清華')
missing_brush = face('CampusBrush', sys.argv[2], brush)
assert not (missing_brush - set('清華'))
heritage = set('中国航天哈尔滨工业大学清華哈爾濱工業大學红色校园行见学微党课彼得·谢·斯维利道夫')
history = (root / 'src/history51.js').read_text().split('const captions=[')[1].split('\n ]')[0]
heritage.update(c for c in history if '\u3000' <= c <= '\u9fff')
missing = face('CampusSong', sys.argv[3], missing | heritage)
assert not missing, sorted(missing)
(root / 'src/data/lettering.json').write_text(json.dumps(result, separators=(',', ':'))+'\n')
