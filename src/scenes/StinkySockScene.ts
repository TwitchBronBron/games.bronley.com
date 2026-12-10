import Phaser from 'phaser';
import { SceneName } from '../constants';

export default class StinkySockScene extends Phaser.Scene {
    constructor() {
        super(SceneName.StinkySockScene);
    }

    create() {
        // Stinky Sock UI is rendered by the SolidJS overlay.
    }
}
