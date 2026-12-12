import { Plugin } from 'obsidian';
import { NewFileNameInterceptor } from './interceptor.ts';
import { generateFileName } from './naming/generateName.ts';
import { CustomNewFileSettingTab, DEFAULT_SETTINGS, type CustomNewFileSettings } from './settings.ts';

export default class CustomNewFilePlugin extends Plugin {
	settings: CustomNewFileSettings = { ...DEFAULT_SETTINGS };

	private interceptor: NewFileNameInterceptor | null = null;

	async onload(): Promise<void> {
		await this.loadSettings();
		this.interceptor = new NewFileNameInterceptor(this.app, () =>
			generateFileName(this.settings.template, new Date()),
		);
		this.interceptor.install();
		this.addSettingTab(new CustomNewFileSettingTab(this.app, this));
	}

	onunload(): void {
		this.interceptor?.uninstall();
		this.interceptor = null;
	}

	async loadSettings(): Promise<void> {
		this.settings = { ...DEFAULT_SETTINGS, ...(await this.loadData()) };
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}
}
