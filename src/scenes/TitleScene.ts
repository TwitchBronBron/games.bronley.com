import Phaser from 'phaser';
import { SceneName } from '../constants';

export default class TitleScene extends Phaser.Scene {
    constructor() {
        super(SceneName.TitleScene);
    }

    create() {
        // Title UI is rendered by the SolidJS shell overlay.
    }
}
