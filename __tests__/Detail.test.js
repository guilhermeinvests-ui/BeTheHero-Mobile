import React from 'react';
import { Linking } from 'react-native';
import { render, screen, fireEvent } from '@testing-library/react-native';
import * as MailComposer from 'expo-mail-composer';

jest.mock('expo-mail-composer', () => ({
  composeAsync: jest.fn(() => Promise.resolve({ status: 'sent' })),
}));

const mockGoBack = jest.fn();
const mockIncident = {
  id: 1,
  name: 'APAD',
  title: 'Cadelinha atropelada',
  value: 120,
  email: 'contato@apad.org',
  whatsapp: '5511999999999',
  city: 'São Paulo',
  uf: 'SP',
};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ goBack: mockGoBack }),
  useRoute: () => ({ params: { incident: mockIncident } }),
}));

import Detail from '../src/pages/Detail';

describe('Detail page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders the incident from route params', async () => {
    await render(<Detail />);

    expect(screen.getByText('APAD de São Paulo/SP')).toBeTruthy();
    expect(screen.getByText('Cadelinha atropelada')).toBeTruthy();
    expect(screen.getByText('Salve o dia!')).toBeTruthy();
  });

  it('opens WhatsApp with the help message', async () => {
    await render(<Detail />);

    await fireEvent.press(screen.getByText('WhatsApp'));

    expect(Linking.openURL).toHaveBeenCalledTimes(1);
    const url = Linking.openURL.mock.calls[0][0];
    expect(url).toContain('whatsapp://send?phone=5511999999999&text=');
    expect(url).toContain('Olá APAD');
    expect(url).toContain('"Cadelinha atropelada"');
  });

  it('composes an email to the ONG with the help message', async () => {
    await render(<Detail />);

    await fireEvent.press(screen.getByText('Email'));

    expect(MailComposer.composeAsync).toHaveBeenCalledTimes(1);
    const options = MailComposer.composeAsync.mock.calls[0][0];
    expect(options.subject).toBe('Herói do caso: Cadelinha atropelada');
    expect(options.recipients).toEqual(['contato@apad.org']);
    expect(options.body).toContain('Olá APAD');
  });
});
