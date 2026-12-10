import Phaser from 'phaser';
import { SceneName } from '../constants';

export default class DecorateScene extends Phaser.Scene {
    constructor() {
        super(SceneName.DecorateScene);
    }

    create() {
        // Decorate UI is rendered by the SolidJS overlay.
    }
}
