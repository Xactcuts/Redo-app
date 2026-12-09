/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { addDoc } from 'firebase/firestore';
import MoodTrackingScreen from '../src/screens/MoodTrackingScreen';

jest.useFakeTimers();

// En inloggad testanvändare.
jest.mock('../src/auth/AuthContext', () => {
  const auth = { user: { uid: 'test-uid' }, initializing: false, refreshUser: jest.fn() };
  return { useAuth: () => auth };
});

test('det räcker att välja en känsla – sparar och går tillbaka', async () => {
  const navigation = { goBack: jest.fn() } as any;
  (addDoc as jest.Mock).mockResolvedValueOnce({ id: 'ny' });

  let r!: ReactTestRenderer.ReactTestRenderer;
  await ReactTestRenderer.act(() => {
    r = ReactTestRenderer.create(
      <MoodTrackingScreen navigation={navigation} route={{ key: 'x', name: 'Mood Tracking' } as any} />,
    );
  });

  const button = (label: string) =>
    r.root.find((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === label);
  const saveButton = () =>
    r.root.find(
      (n) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function' &&
        n.findAll((c) => c.props.children === 'Spara incheckning').length > 0,
    );

  expect(saveButton().props.disabled).toBe(true);

  await ReactTestRenderer.act(() => button('Lugn').props.onPress());
  expect(saveButton().props.disabled).toBe(false);

  await ReactTestRenderer.act(async () => {
    await saveButton().props.onPress();
  });

  expect(addDoc).toHaveBeenCalledWith(
    undefined,
    expect.objectContaining({ value: null, emotion: 'calm', tags: [], note: null }),
  );
  expect(navigation.goBack).toHaveBeenCalled();

  await ReactTestRenderer.act(() => r.unmount());
});
