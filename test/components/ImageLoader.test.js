import React from 'react';
import { mount } from 'enzyme';
import ImageLoader from '../../src/components/common/ImageLoader';
import fileMock from '../__mocks__/fileMock';

describe('ImageLoader', () => {
  beforeEach(() => {
    // reset module-level cache by re-requiring the module fresh
    jest.resetModules();
  });

  test('shows spinner when not loaded and hides after load', () => {
    const src = 'https://example.com/image.png';
    const wrapper = mount(<ImageLoader src={src} />);

    // initially should show loading spinner
    expect(wrapper.find('svg').exists()).toBe(true);
    expect(wrapper.find('img').hasClass('is-img-loading')).toBe(true);

    // simulate load
    wrapper.find('img').simulate('load');
    wrapper.update();

    expect(wrapper.find('svg').exists()).toBe(false);
    expect(wrapper.find('img').hasClass('is-img-loaded')).toBe(true);
  });

  test('persists loaded state across instances via cache', () => {
    const src = 'https://example.com/cached.png';
    const first = mount(<ImageLoader src={src} />);
    first.find('img').simulate('load');
    first.update();
    expect(first.find('img').hasClass('is-img-loaded')).toBe(true);

    // mount a new instance with same src; it should be loaded immediately
    const second = mount(<ImageLoader src={src} />);
    expect(second.find('svg').exists()).toBe(false);
    expect(second.find('img').hasClass('is-img-loaded')).toBe(true);
  });

  test('replaces src with fallback on error', () => {
    const src = 'https://example.com/broken.png';
    const wrapper = mount(<ImageLoader src={src} />);

    const img = wrapper.find('img');

    // Prepare a fake event where currentTarget.src is not fallback
    const event = { currentTarget: { src: 'https://example.com/broken.png' } };
    img.prop('onError')(event);

    // handler should set event.currentTarget.src to the fallback (which is mocked by fileMock)
    expect(event.currentTarget.src).toBe(fileMock);

    // If error happens again and src already equals fallback, it should mark as loaded
    const event2 = { currentTarget: { src: fileMock } };
    img.prop('onError')(event2);
    wrapper.update();
    expect(wrapper.find('svg').exists()).toBe(false);
  });
});
