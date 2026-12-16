/**
 * Minimal Reanimated mock for unit tests: animations resolve instantly to
 * their target values, so assertions can focus on behaviour, not timing.
 */
const React = require('react');
const { View, Text, ScrollView, FlatList, Image } = require('react-native');

const identity = (v) => v;

function sharedValue(initial) {
  let current = initial;
  return {
    get value() {
      return current;
    },
    set value(v) {
      current = v;
    },
    get: () => current,
    set: (v) => {
      current = typeof v === 'function' ? v(current) : v;
    },
  };
}

function createAnimatedComponent(Component) {
  return React.forwardRef(function AnimatedComponent({ entering, exiting, layout, animatedProps, ...props }, ref) {
    return React.createElement(Component, { ...props, ...(animatedProps || {}), ref });
  });
}

function layoutBuilder() {
  const builder = {};
  for (const m of ['delay', 'duration', 'springify', 'damping', 'withCallback', 'easing']) builder[m] = () => builder;
  return builder;
}

const Easing = new Proxy({}, { get: () => () => identity });

module.exports = {
  __esModule: true,
  default: {
    View: createAnimatedComponent(View),
    Text: createAnimatedComponent(Text),
    ScrollView: createAnimatedComponent(ScrollView),
    FlatList: createAnimatedComponent(FlatList),
    Image: createAnimatedComponent(Image),
    createAnimatedComponent,
  },
  createAnimatedComponent,
  useSharedValue: (v) => React.useState(() => sharedValue(v))[0],
  useAnimatedStyle: (fn) => fn(),
  useAnimatedProps: (fn) => fn(),
  useReducedMotion: () => false,
  withTiming: (v, _c, cb) => {
    cb && cb(true);
    return v;
  },
  withSpring: identity,
  withDelay: (_d, v) => v,
  withRepeat: identity,
  cancelAnimation: () => {},
  Easing,
  FadeInDown: layoutBuilder(),
  FadeInUp: layoutBuilder(),
  FadeOutUp: layoutBuilder(),
};
