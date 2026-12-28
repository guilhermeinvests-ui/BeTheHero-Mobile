import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';

jest.mock('../src/services/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

import api from '../src/services/api';
import Incidents from '../src/pages/Incidents';

const incident = {
  id: 1,
  name: 'APAD',
  title: 'Cadelinha atropelada',
  value: 120,
  email: 'contato@apad.org',
  whatsapp: '5511999999999',
  city: 'São Paulo',
  uf: 'SP',
};

describe('Incidents page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockResolvedValue({
      data: { incidents: [incident] },
      headers: { 'x-total-count': '1' },
    });
  });

  it('loads incidents from the API and renders them', async () => {
    await render(<Incidents />);

    expect(await screen.findByText('Bem-vindo!')).toBeTruthy();
    expect(await screen.findByText('APAD')).toBeTruthy();
    expect(screen.getByText('Cadelinha atropelada')).toBeTruthy();
    expect(api.get).toHaveBeenCalledWith('incidents', { params: { page: 1 } });
  });

  it('navigates to Detail with the incident when details are pressed', async () => {
    await render(<Incidents />);

    await fireEvent.press(await screen.findByText('Ver mais detalhes'));

    expect(mockNavigate).toHaveBeenCalledWith('Detail', { incident });
  });
});
