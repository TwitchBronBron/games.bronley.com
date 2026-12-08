import Phaser from 'phaser';
import { SceneName } from '../constants';

export default class MemoryOrderScene extends Phaser.Scene {
    constructor() {
        super(SceneName.MemoryOrderScene);
    }

    create() {
        // Memory Order UI is rendered by the SolidJS overlay.
    }
}
