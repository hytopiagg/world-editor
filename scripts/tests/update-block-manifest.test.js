const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { test } = require('node:test');

function fixture(t, manifest, blocks) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'block-manifest-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const script = path.join(root, 'scripts/update-block-manifest.js');
    const manifestPath = path.join(root, 'src/js/blocks/block-manifest.json');
    const blocksDir = path.join(root, 'public/assets/blocks');
    for (const dir of [path.dirname(script), path.dirname(manifestPath), blocksDir]) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.copyFileSync(path.join(__dirname, '../update-block-manifest.js'), script);
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
    const add = name => fs.writeFileSync(path.join(blocksDir, `${name}.png`), '');
    blocks.forEach(add);
    return {
        add,
        remove: name => fs.unlinkSync(path.join(blocksDir, `${name}.png`)),
        raw: () => fs.readFileSync(manifestPath, 'utf8'),
        run() {
            execFileSync(process.execPath, [script], { encoding: 'utf8' });
            return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        },
    };
}

test('new blocks receive sorted IDs above existing assignments', t => {
    const f = fixture(t, { stone: 5, wood: 9 }, ['stone', 'wood', 'zinc', 'ash']);
    assert.deepEqual(f.run(), { stone: 5, wood: 9, ash: 10, zinc: 11 });
});

test('removing the highest-ID block never makes its ID available again', t => {
    const f = fixture(t, { stone: 1, wood: 2 }, ['stone', 'wood']);
    f.remove('wood');
    f.run();
    f.add('sand');
    assert.deepEqual(f.run(), { stone: 1, wood: 2, sand: 3 });
});

test('a restored block retains its ID even after another block is added', t => {
    const f = fixture(t, { stone: 1, wood: 2, glass: 8 }, ['stone', 'wood', 'glass']);
    f.remove('wood');
    f.add('sand');
    f.run();
    f.add('wood');
    assert.deepEqual(f.run(), { stone: 1, wood: 2, glass: 8, sand: 9 });
});

test('an empty asset directory preserves the historical ID namespace', t => {
    const f = fixture(t, { stone: 4, wood: 9 }, []);
    f.run();
    f.add('sand');
    assert.deepEqual(f.run(), { stone: 4, wood: 9, sand: 10 });
});

test('unchanged assets leave the manifest byte-for-byte unchanged', t => {
    const f = fixture(t, { stone: 1, wood: 2 }, ['stone', 'wood']);
    const before = f.raw();
    f.run();
    assert.equal(f.raw(), before);
});
