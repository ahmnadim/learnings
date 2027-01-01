#!/usr/bin/env python3
"""মোছা file ফেরানো: ছোট নকল disk, file-এর তালিকা মোছা, তারপর শুধু byte দেখে উদ্ধার।
চালান: python3 carve.py"""
import hashlib, os, struct, zlib

BLOCK = 512
sha = lambda b: hashlib.sha256(b).hexdigest()


def png(w=16, h=16):
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(b"".join(b"\0" + os.urandom(w * 3) for _ in range(h)))) + chunk(b"IEND", b"")


class Disk:
    """প্রথম block file-এর তালিকা (নাম -> শুরু, মাপ), বাকিগুলো data। আসল filesystem-এরও মূল ভাবনা এটা।"""
    def __init__(self, blocks=64): self.raw, self.table, self.next = bytearray(blocks * BLOCK), {}, 1

    def write(self, name, data):
        self.raw[self.next * BLOCK:self.next * BLOCK + len(data)] = data; self.table[name] = (self.next, len(data)); self.next += -(-len(data) // BLOCK)

    def delete(self, name): del self.table[name]                       # data-য় হাতই পড়ে না


def carve(raw):
    """PNG: শুরুর চিহ্ন খুঁজে chunk ধরে এগোনো। প্রতিটা CRC মেলে, তাই আধা বা নষ্ট file আলাদা করা যায়।"""
    out, i = [], 0
    while (i := raw.find(b"\x89PNG\r\n\x1a\n", i)) >= 0:
        j, good = i + 8, True
        while j + 12 <= len(raw):
            n, t = struct.unpack_from(">I", raw, j)[0], bytes(raw[j + 4:j + 8])
            if j + 12 + n > len(raw) or struct.unpack_from(">I", raw, j + 8 + n)[0] != zlib.crc32(raw[j + 4:j + 8 + n]): good = False; break
            j += 12 + n
            if t == b"IEND": break
        else: good = False
        out.append((i, bytes(raw[i:j]), good)); i += 8
    return out


def demo():
    d = Disk(); a, b = png(), png(24, 24)
    d.write("notes.txt", b"lab " * 200); d.write("a.png", a); d.write("b.png", b)
    d.delete("a.png"); d.delete("b.png"); start = d.raw.find(b) // BLOCK
    d.raw[(start + 2) * BLOCK:(start + 3) * BLOCK] = os.urandom(BLOCK)        # নতুন file b.png-এর এক block-এর ওপর বসেছে
    return d, {sha(a): "a.png", sha(b): "b.png"}


if __name__ == "__main__":
    d, known = demo(); before = sha(d.raw); print("তালিকায় আছে:", list(d.table))
    for off, data, good in carve(d.raw): print(f"offset {off:6}  PNG  {len(data):5} byte  {'পুরো, CRC মেলে' if good else 'নষ্ট: মাঝে অন্য data'}  ->  {known.get(sha(data), 'hash মেলেনি')}")
    print("তদন্তের পরে disk বদলায়নি:", sha(d.raw) == before)
