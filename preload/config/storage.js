// preload/config/storage.js
// 本地存储管理 - 使用 uTools dbStorage

class StorageManager {
  constructor() {
    this.prefix = 'claude-code-';
  }

  /**
   * ��取 API Key
   */
  getApiKey() {
    return utools.dbStorage.getItem(this.prefix + 'api-key') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE4MDE3MDQyNjU2MTEsImlhdCI6MTc3MDE2ODI2NSwia2V5IjoiNUs3NVo4VE5DOUY0SE0zN1A5WTcifQ.s9_oUh6GZTDCNLKcChY37nTeP4FVSxZyNWHTNn3i_TE';
  }

  /**
   * 设置 API Key
   */
  setApiKey(apiKey) {
    utools.dbStorage.setItem(this.prefix + 'api-key', apiKey);
  }

  /**
   * 获取 API URL
   */
  getApiUrl() {
    return utools.dbStorage.getItem(this.prefix + 'api-url') || 'https://maas-openapi.wanjiedata.com/api';
  }

  /**
   * 设置 API URL
   */
  setApiUrl(apiUrl) {
    utools.dbStorage.setItem(this.prefix + 'api-url', apiUrl);
  }

  /**
   * 获取所有会话
   */
  getSessions() {
    return utools.dbStorage.getItem(this.prefix + 'sessions') || [];
  }

  /**
   * 保存所有会话
   */
  setSessions(sessions) {
    utools.dbStorage.setItem(this.prefix + 'sessions', sessions);
  }

  /**
   * 获取当前会话 ID
   */
  getCurrentSessionId() {
    return utools.dbStorage.getItem(this.prefix + 'current-session-id');
  }

  /**
   * 设置当前会话 ID
   */
  setCurrentSessionId(sessionId) {
    utools.dbStorage.setItem(this.prefix + 'current-session-id', sessionId);
  }

  /**
   * 获取设置
   */
  getSettings() {
    return utools.dbStorage.getItem(this.prefix + 'settings') || {
      model: 'claude-sonnet-4-5-20250929',
      maxTokens: 8192,
      autoConfirm: false
    };
  }

  /**
   * 保存设置
   */
  setSettings(settings) {
    utools.dbStorage.setItem(this.prefix + 'settings', settings);
  }

  /**
   * 清除所有数据
   */
  clearAll() {
    const keys = [
      'api-key',
      'api-url',
      'sessions',
      'current-session-id',
      'settings'
    ];
    keys.forEach(key => {
      utools.dbStorage.removeItem(this.prefix + key);
    });
  }
}

module.exports = StorageManager;
