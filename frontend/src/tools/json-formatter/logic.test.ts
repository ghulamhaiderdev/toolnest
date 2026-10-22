import { describe, expect, it } from 'vitest';
import { formatJson, minifyJson } from './logic';

describe('formatJson', () => {
  it('pretty-prints with 2 spaces', () => {
    const r = formatJson('{"a":1,"b":[1,2]}');
    expect(r.ok && r.output).toBe('{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ]\n}');
  });
  it('supports tab indent', () => {
    const r = formatJson('{"a":1}', 'tab');
    expect(r.ok && r.output).toBe('{\n\t"a": 1\n}');
  });
  it('sorts keys at every level but keeps array order', () => {
    const r = formatJson('{"b":{"z":1,"a":2},"a":[3,1]}', 2, true);
    expect(r.ok && r.output).toBe('{\n  "a": [\n    3,\n    1\n  ],\n  "b": {\n    "a": 2,\n    "z": 1\n  }\n}');
  });
  it('reports type and size', () => {
    const r = formatJson('{"a":1,"b":2}');
    expect(r.ok && r.stats).toEqual({ type: 'object', size: 2 });
  });
  it('rejects empty input', () => {
    expect(formatJson('   ').ok).toBe(false);
  });
  it('reports a position for invalid JSON', () => {
    const r = formatJson('{\n  "a": 1,\n  "b": }');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.message).toContain('Invalid JSON');
      expect(r.line).toBe(3);
      expect(r.column).toBe(8);
    }
  });
  it('flags a trailing comma', () => {
    const r = formatJson('[1,2,]');
    expect(!r.ok && r.message).toContain('trailing comma');
  });
  it('accepts valid edge cases', () => {
    expect(formatJson('"text"').ok).toBe(true);
    expect(formatJson('-1.5e3').ok).toBe(true);
    expect(formatJson('{"a":"\\u0041\\n"}').ok).toBe(true);
  });
  it('rejects extra text after the value', () => {
    expect(formatJson('{} x').ok).toBe(false);
  });
  it('hints about single quotes', () => {
    const r = formatJson("{'a': 1}");
    expect(!r.ok && r.message).toContain('double quotes');
  });
});

describe('minifyJson', () => {
  it('removes whitespace', () => {
    const r = minifyJson('{\n "a": 1,\n "b": [ 1, 2 ]\n}');
    expect(r.ok && r.output).toBe('{"a":1,"b":[1,2]}');
  });
});
