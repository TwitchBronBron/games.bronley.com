import Phaser from 'phaser';
import { SceneName } from '../constants';

export default class FeedAnimalsScene extends Phaser.Scene {
    constructor() {
        super(SceneName.FeedAnimalsScene);
    }

    create() {
        // Feed the Animals UI is rendered by the SolidJS overlay.
    }
}
