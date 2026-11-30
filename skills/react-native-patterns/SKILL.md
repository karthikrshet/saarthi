---
name: react-native-patterns
description: "React Native patterns: navigation, lists, native modules, offline storage, performance and release builds."
tags: [mobile, frontend]
---

# React Native Patterns

## When to use

- React Native or Expo apps

## Procedure

1. Use FlashList/FlatList with stable keys
2. Keep JS thread light; move heavy work to native or workers
3. Persist with MMKV/SQLite
4. Handle permissions and deep links
5. Use EAS or Fastlane for releases

## Checklist

- [ ] Release build tested on device
- [ ] Hermes enabled

## Anti-patterns

- Inline functions causing list re-renders
