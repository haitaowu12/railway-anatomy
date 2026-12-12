import {facilities as control} from './facility-control.js';
import {facilities as power} from './facility-power.js';
import {facilities as station} from './facility-station.js';
import {facilities as workshop} from './facility-workshop.js';
import {facilities as civil} from './facility-civil.js';
import {facilities as services} from './facility-services.js';
export const FACILITIES=[...control,...power,...station,...workshop,...civil,...services];
export const byId=new Map(FACILITIES.map(f=>[f.id,f]));
