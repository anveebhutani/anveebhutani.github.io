import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clusterPins, type Pin } from '../src/lib/cluster'
import { getInstagramEmbed, getVideoEmbed } from '../src/lib/embeds'
import { isHttpUrl } from '../src/lib/fields'

test('YouTube links in every common form play on the site', () => {
  for (const url of [
    'https://www.youtube.com/watch?v=abcdefghijk',
    'https://youtu.be/abcdefghijk?si=share',
    'https://m.youtube.com/shorts/abcdefghijk',
    'https://www.youtube.com/live/abcdefghijk',
  ]) assert.match(getVideoEmbed(url)?.src || '', /youtube-nocookie\.com\/embed\/abcdefghijk/)
  assert.match(getVideoEmbed('https://youtu.be/abcdefghijk?t=95')?.src || '', /start=95/)
})

test('unknown or lookalike video sites fall back to a link', () => {
  for (const url of ['https://www.cnn.com/videos/1', 'https://youtube.com.evil.test/watch?v=abcdefghijk', 'https://www.youtube.com/@channel', 'nonsense'])
    assert.equal(getVideoEmbed(url), null)
})

test('Instagram posts and Reels are recognised, profiles are not', () => {
  assert.equal(getInstagramEmbed('https://www.instagram.com/reels/AbC_1-2/?igsh=x')?.src, 'https://www.instagram.com/reel/AbC_1-2/embed/')
  assert.equal(getInstagramEmbed('https://instagram.com/someone/p/AbC/')?.src, 'https://www.instagram.com/p/AbC/embed/')
  assert.equal(getInstagramEmbed('https://www.instagram.com/someone/'), null)
})

test('only web links are accepted', () => {
  assert.equal(isHttpUrl('https://example.com'), true)
  assert.equal(isHttpUrl('javascript:alert(1)'), false)
})

test('nearby map pins merge and each story counts once', () => {
  const pin = (id: number, x: number, stories: number[]) => ({ id, x, y: 0, name: `${id}`, stories: stories.map((story) => ({ id: story })) }) as unknown as Pin
  const clusters = clusterPins([pin(1, 0, [1, 2]), pin(2, 5, [2]), pin(3, 100, [3])], 20)
  assert.deepEqual(clusters.map(({ count }) => count), [2, 1])
})
