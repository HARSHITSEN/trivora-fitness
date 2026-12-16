import { fireEvent, screen } from '@testing-library/react-native';
import { useState } from 'react';

import { renderWithTheme } from '@/test/renderWithTheme';

import { initialsOf } from '../Avatar';
import { Button } from '../Button';
import { OtpInput } from '../OtpInput';
import { TextField } from '../TextField';

describe('Button', () => {
  it('fires onPress and exposes an accessible label', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Button label="Sign In" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is disabled and busy while loading', async () => {
    const onPress = jest.fn();
    await renderWithTheme(<Button label="Save" onPress={onPress} loading />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('TextField', () => {
  it('shows validation errors', async () => {
    await renderWithTheme(<TextField label="Email" value="" onChangeText={() => {}} error="Enter your email address." />);
    expect(screen.getByText('Enter your email address.')).toBeOnTheScreen();
  });

  it('toggles password visibility', async () => {
    await renderWithTheme(<TextField label="Password" value="secret" onChangeText={() => {}} secure />);
    const input = screen.getByLabelText('Password');
    expect(input.props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeOnTheScreen();
  });
});

describe('OtpInput', () => {
  function Harness({ onComplete }: { onComplete: (v: string) => void }) {
    const [value, setValue] = useState('');
    return <OtpInput value={value} onChange={setValue} onComplete={onComplete} testID="otp" />;
  }

  it('keeps digits only and reports completion', async () => {
    const onComplete = jest.fn();
    await renderWithTheme(<Harness onComplete={onComplete} />);
    await fireEvent.changeText(screen.getByTestId('otp'), '12a-34');
    expect(screen.getByTestId('otp').props.value).toBe('1234');
    expect(onComplete).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId('otp'), '24681099');
    expect(onComplete).toHaveBeenCalledWith('246810');
  });
});

describe('initialsOf', () => {
  it('builds initials from first and last name', () => {
    expect(initialsOf('Aarav Mehta')).toBe('AM');
    expect(initialsOf('  priya  ')).toBe('P');
    expect(initialsOf('')).toBe('?');
  });
});
