import {
  Component, OnInit, Output, EventEmitter,
  ChangeDetectionStrategy, signal, computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// ── Datos embebidos del metrics.json ────────────────────────────────────────
const METRICS_DATA = {
  best_val_acc: 0.8829,
  test_precision: 0.8877,
  test_recall: 0.8824,
  test_f1: 0.8819,
  epochs: 25,
  num_classes: 120,
  device: 'cuda',
  trained_at: '2026-05-13T20:38:06.855513',
  history: {
    train_loss: [4.1727,2.5729,1.8232,1.5791,1.4787,1.4069,1.3715,1.3323,1.3108,1.2904,1.2765,1.2629,1.2511,1.2423,1.2412,1.2298,1.2255,1.2208,1.2190,1.2143,1.2117,1.2109,1.2091,1.2093,1.2084],
    val_loss:   [3.2152,1.7560,1.5475,1.5183,1.5213,1.5248,1.5374,1.5470,1.5674,1.5716,1.5899,1.5787,1.5986,1.5759,1.5898,1.5846,1.5821,1.5728,1.5745,1.5714,1.5732,1.5706,1.5722,1.5768,1.5736],
    train_acc:  [0.2453,0.6941,0.8216,0.8842,0.9142,0.9415,0.9553,0.9685,0.9741,0.9790,0.9832,0.9869,0.9898,0.9914,0.9914,0.9934,0.9944,0.9952,0.9947,0.9959,0.9965,0.9959,0.9965,0.9962,0.9971],
    val_acc:    [0.6905,0.8411,0.8576,0.8761,0.8790,0.8814,0.8805,0.8795,0.8780,0.8819,0.8780,0.8776,0.8795,0.8756,0.8810,0.8766,0.8790,0.8790,0.8819,0.8805,0.8776,0.8814,0.8819,0.8810,0.8829],
  },
  per_class_report: {
    'n02085620-Chihuahua':                   { precision: 1.0000, recall: 0.8889, f1: 0.9412, support: 18 },
    'n02085782-Japanese_spaniel':            { precision: 0.9333, recall: 1.0000, f1: 0.9655, support: 14 },
    'n02085936-Maltese_dog':                 { precision: 0.8077, recall: 0.9130, f1: 0.8571, support: 23 },
    'n02086079-Pekinese':                    { precision: 1.0000, recall: 0.8824, f1: 0.9375, support: 17 },
    'n02086240-Shih-Tzu':                    { precision: 0.7727, recall: 0.8947, f1: 0.8293, support: 19 },
    'n02086646-Blenheim_spaniel':            { precision: 0.9333, recall: 1.0000, f1: 0.9655, support: 14 },
    'n02086910-papillon':                    { precision: 1.0000, recall: 0.8750, f1: 0.9333, support: 16 },
    'n02087046-toy_terrier':                 { precision: 0.8889, recall: 0.9412, f1: 0.9143, support: 17 },
    'n02087394-Rhodesian_ridgeback':         { precision: 0.6818, recall: 0.7895, f1: 0.7317, support: 19 },
    'n02088094-Afghan_hound':                { precision: 1.0000, recall: 0.9655, f1: 0.9825, support: 29 },
    'n02088238-basset':                      { precision: 0.9231, recall: 1.0000, f1: 0.9600, support: 12 },
    'n02088364-beagle':                      { precision: 0.8947, recall: 0.8095, f1: 0.8500, support: 21 },
    'n02088466-bloodhound':                  { precision: 1.0000, recall: 0.9444, f1: 0.9714, support: 18 },
    'n02088632-bluetick':                    { precision: 0.8750, recall: 0.9545, f1: 0.9130, support: 22 },
    'n02089078-black-and-tan_coonhound':     { precision: 0.9000, recall: 0.9000, f1: 0.9000, support: 10 },
    'n02089867-Walker_hound':                { precision: 0.8333, recall: 0.7895, f1: 0.8108, support: 19 },
    'n02089973-English_foxhound':            { precision: 0.7647, recall: 0.9286, f1: 0.8387, support: 14 },
    'n02090379-redbone':                     { precision: 0.8182, recall: 0.5294, f1: 0.6429, support: 17 },
    'n02090622-borzoi':                      { precision: 0.8462, recall: 0.8462, f1: 0.8462, support: 13 },
    'n02090721-Irish_wolfhound':             { precision: 0.8500, recall: 0.8095, f1: 0.8293, support: 21 },
    'n02091032-Italian_greyhound':           { precision: 0.9474, recall: 1.0000, f1: 0.9730, support: 18 },
    'n02091134-whippet':                     { precision: 0.8696, recall: 0.8696, f1: 0.8696, support: 23 },
    'n02091244-Ibizan_hound':                { precision: 1.0000, recall: 0.8947, f1: 0.9444, support: 19 },
    'n02091467-Norwegian_elkhound':          { precision: 0.9231, recall: 0.9600, f1: 0.9412, support: 25 },
    'n02091635-otterhound':                  { precision: 0.9333, recall: 0.9333, f1: 0.9333, support: 15 },
    'n02091831-Saluki':                      { precision: 0.9474, recall: 0.9000, f1: 0.9231, support: 20 },
    'n02092002-Scottish_deerhound':          { precision: 0.8636, recall: 0.9500, f1: 0.9048, support: 20 },
    'n02092339-Weimaraner':                  { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 19 },
    'n02093256-Staffordshire_bullterrier':   { precision: 0.5333, recall: 0.5333, f1: 0.5333, support: 15 },
    'n02093428-American_Staffordshire_terrier': { precision: 0.5263, recall: 0.6250, f1: 0.5714, support: 16 },
    'n02093647-Bedlington_terrier':          { precision: 0.8571, recall: 1.0000, f1: 0.9231, support: 18 },
    'n02093754-Border_terrier':              { precision: 0.9375, recall: 1.0000, f1: 0.9677, support: 15 },
    'n02093859-Kerry_blue_terrier':          { precision: 1.0000, recall: 0.9412, f1: 0.9697, support: 17 },
    'n02093991-Irish_terrier':               { precision: 0.9286, recall: 0.8667, f1: 0.8966, support: 15 },
    'n02094114-Norfolk_terrier':             { precision: 0.7500, recall: 0.9231, f1: 0.8276, support: 13 },
    'n02094258-Norwich_terrier':             { precision: 0.8095, recall: 1.0000, f1: 0.8947, support: 17 },
    'n02094433-Yorkshire_terrier':           { precision: 0.8667, recall: 0.6842, f1: 0.7647, support: 19 },
    'n02095314-wire-haired_fox_terrier':     { precision: 1.0000, recall: 0.8462, f1: 0.9167, support: 13 },
    'n02095570-Lakeland_terrier':            { precision: 0.8750, recall: 0.8750, f1: 0.8750, support: 16 },
    'n02095889-Sealyham_terrier':            { precision: 0.8824, recall: 0.9375, f1: 0.9091, support: 16 },
    'n02096051-Airedale':                    { precision: 0.9333, recall: 1.0000, f1: 0.9655, support: 28 },
    'n02096177-cairn':                       { precision: 1.0000, recall: 0.7857, f1: 0.8800, support: 14 },
    'n02096294-Australian_terrier':          { precision: 1.0000, recall: 0.7059, f1: 0.8276, support: 17 },
    'n02096437-Dandie_Dinmont':              { precision: 0.9545, recall: 1.0000, f1: 0.9767, support: 21 },
    'n02096585-Boston_bull':                 { precision: 0.9091, recall: 0.9524, f1: 0.9302, support: 21 },
    'n02097047-miniature_schnauzer':         { precision: 0.7692, recall: 0.6667, f1: 0.7143, support: 15 },
    'n02097130-giant_schnauzer':             { precision: 0.8571, recall: 0.8000, f1: 0.8276, support: 15 },
    'n02097209-standard_schnauzer':          { precision: 0.7143, recall: 0.7895, f1: 0.7500, support: 19 },
    'n02097298-Scotch_terrier':              { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 17 },
    'n02097474-Tibetan_terrier':             { precision: 1.0000, recall: 0.8571, f1: 0.9231, support: 21 },
    'n02097658-silky_terrier':               { precision: 0.6471, recall: 0.9167, f1: 0.7586, support: 12 },
    'n02098105-soft-coated_wheaten_terrier': { precision: 1.0000, recall: 0.7917, f1: 0.8837, support: 24 },
    'n02098286-West_Highland_white_terrier': { precision: 0.9333, recall: 1.0000, f1: 0.9655, support: 14 },
    'n02098413-Lhasa':                       { precision: 0.8750, recall: 0.6667, f1: 0.7568, support: 21 },
    'n02099267-flat-coated_retriever':       { precision: 0.9375, recall: 0.8824, f1: 0.9091, support: 17 },
    'n02099429-curly-coated_retriever':      { precision: 1.0000, recall: 0.9231, f1: 0.9600, support: 13 },
    'n02099601-golden_retriever':            { precision: 0.8889, recall: 0.8889, f1: 0.8889, support: 18 },
    'n02099712-Labrador_retriever':          { precision: 0.8333, recall: 1.0000, f1: 0.9091, support: 15 },
    'n02099849-Chesapeake_Bay_retriever':    { precision: 0.8750, recall: 1.0000, f1: 0.9333, support: 21 },
    'n02100236-German_short-haired_pointer': { precision: 1.0000, recall: 0.9444, f1: 0.9714, support: 18 },
    'n02100583-vizsla':                      { precision: 0.8462, recall: 0.7857, f1: 0.8148, support: 14 },
    'n02100735-English_setter':              { precision: 0.9333, recall: 0.9333, f1: 0.9333, support: 15 },
    'n02100877-Irish_setter':                { precision: 0.9333, recall: 0.8750, f1: 0.9032, support: 16 },
    'n02101006-Gordon_setter':               { precision: 1.0000, recall: 0.9500, f1: 0.9744, support: 20 },
    'n02101388-Brittany_spaniel':            { precision: 0.9091, recall: 0.9091, f1: 0.9091, support: 11 },
    'n02101556-clumber':                     { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 17 },
    'n02102040-English_springer':            { precision: 0.9048, recall: 0.8636, f1: 0.8837, support: 22 },
    'n02102177-Welsh_springer_spaniel':      { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 9 },
    'n02102318-cocker_spaniel':              { precision: 0.8667, recall: 0.8125, f1: 0.8387, support: 16 },
    'n02102480-Sussex_spaniel':              { precision: 1.0000, recall: 0.9048, f1: 0.9500, support: 21 },
    'n02102973-Irish_water_spaniel':         { precision: 0.9333, recall: 0.9333, f1: 0.9333, support: 15 },
    'n02104029-kuvasz':                      { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 15 },
    'n02104365-schipperke':                  { precision: 0.9286, recall: 0.7647, f1: 0.8387, support: 17 },
    'n02105056-groenendael':                 { precision: 0.9231, recall: 1.0000, f1: 0.9600, support: 12 },
    'n02105162-malinois':                    { precision: 0.7727, recall: 1.0000, f1: 0.8718, support: 17 },
    'n02105251-briard':                      { precision: 0.9333, recall: 0.9333, f1: 0.9333, support: 15 },
    'n02105412-kelpie':                      { precision: 0.8000, recall: 0.9091, f1: 0.8511, support: 22 },
    'n02105505-komondor':                    { precision: 0.9000, recall: 1.0000, f1: 0.9474, support: 18 },
    'n02105641-Old_English_sheepdog':        { precision: 0.9130, recall: 0.9545, f1: 0.9333, support: 22 },
    'n02105855-Shetland_sheepdog':           { precision: 0.7500, recall: 0.6000, f1: 0.6667, support: 10 },
    'n02106030-collie':                      { precision: 0.5000, recall: 0.5000, f1: 0.5000, support: 14 },
    'n02106166-Border_collie':               { precision: 0.5333, recall: 0.5714, f1: 0.5517, support: 14 },
    'n02106382-Bouvier_des_Flandres':        { precision: 0.9375, recall: 1.0000, f1: 0.9677, support: 15 },
    'n02106550-Rottweiler':                  { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 14 },
    'n02106662-German_shepherd':             { precision: 0.9167, recall: 0.8462, f1: 0.8800, support: 13 },
    'n02107142-Doberman':                    { precision: 0.8462, recall: 0.9167, f1: 0.8800, support: 12 },
    'n02107312-miniature_pinscher':          { precision: 0.8889, recall: 0.9412, f1: 0.9143, support: 17 },
    'n02107574-Greater_Swiss_Mountain_dog':  { precision: 0.7222, recall: 0.8667, f1: 0.7879, support: 15 },
    'n02107683-Bernese_mountain_dog':        { precision: 0.8261, recall: 0.9500, f1: 0.8837, support: 20 },
    'n02107908-Appenzeller':                 { precision: 0.7692, recall: 0.6250, f1: 0.6897, support: 16 },
    'n02108000-EntleBucher':                 { precision: 0.9524, recall: 0.8696, f1: 0.9091, support: 23 },
    'n02108089-boxer':                       { precision: 0.8571, recall: 0.8000, f1: 0.8276, support: 15 },
    'n02108422-bull_mastiff':                { precision: 0.8235, recall: 1.0000, f1: 0.9032, support: 14 },
    'n02108551-Tibetan_mastiff':             { precision: 0.9474, recall: 0.9474, f1: 0.9474, support: 19 },
    'n02108915-French_bulldog':              { precision: 0.9583, recall: 0.9583, f1: 0.9583, support: 24 },
    'n02109047-Great_Dane':                  { precision: 0.9333, recall: 0.8235, f1: 0.8750, support: 17 },
    'n02109525-Saint_Bernard':               { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 12 },
    'n02109961-Eskimo_dog':                  { precision: 0.5000, recall: 0.5625, f1: 0.5294, support: 16 },
    'n02110063-malamute':                    { precision: 0.6000, recall: 0.8000, f1: 0.6857, support: 15 },
    'n02110185-Siberian_husky':              { precision: 0.7059, recall: 0.5000, f1: 0.5854, support: 24 },
    'n02110627-affenpinscher':               { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 15 },
    'n02110806-basenji':                     { precision: 0.9375, recall: 0.9375, f1: 0.9375, support: 16 },
    'n02110958-pug':                         { precision: 1.0000, recall: 0.9524, f1: 0.9756, support: 21 },
    'n02111129-Leonberg':                    { precision: 0.9000, recall: 1.0000, f1: 0.9474, support: 18 },
    'n02111277-Newfoundland':                { precision: 0.9444, recall: 0.8500, f1: 0.8947, support: 20 },
    'n02111500-Great_Pyrenees':              { precision: 0.8696, recall: 0.9524, f1: 0.9091, support: 21 },
    'n02111889-Samoyed':                     { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 26 },
    'n02112018-Pomeranian':                  { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 26 },
    'n02112137-chow':                        { precision: 0.9286, recall: 0.9286, f1: 0.9286, support: 14 },
    'n02112350-keeshond':                    { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 19 },
    'n02112706-Brabancon_griffon':           { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 17 },
    'n02113023-Pembroke':                    { precision: 0.9231, recall: 0.8000, f1: 0.8571, support: 15 },
    'n02113186-Cardigan':                    { precision: 0.7059, recall: 0.7059, f1: 0.7059, support: 17 },
    'n02113624-toy_poodle':                  { precision: 0.6000, recall: 0.6667, f1: 0.6316, support: 9 },
    'n02113712-miniature_poodle':            { precision: 0.6154, recall: 0.6154, f1: 0.6154, support: 13 },
    'n02113799-standard_poodle':             { precision: 0.8000, recall: 0.6667, f1: 0.7273, support: 12 },
    'n02113978-Mexican_hairless':            { precision: 1.0000, recall: 1.0000, f1: 1.0000, support: 13 },
    'n02115641-dingo':                       { precision: 0.9231, recall: 0.8571, f1: 0.8889, support: 14 },
    'n02115913-dhole':                       { precision: 0.9444, recall: 0.8947, f1: 0.9189, support: 19 },
    'n02116738-African_hunting_dog':         { precision: 0.9444, recall: 1.0000, f1: 0.9714, support: 17 },
  }
};

interface ClassRow {
  name: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

@Component({
  selector: 'app-metrics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './metrics.component.html',
  styleUrls: ['./metrics.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MetricsComponent implements OnInit {

  @Output() goBack = new EventEmitter<void>();

  // ── Datos globales ────────────────────────────────────────────────────────
  testPrecision = METRICS_DATA.test_precision;
  testRecall    = METRICS_DATA.test_recall;
  testF1        = METRICS_DATA.test_f1;
  bestValAcc    = METRICS_DATA.best_val_acc;
  epochs        = METRICS_DATA.epochs;
  numClasses    = METRICS_DATA.num_classes;
  device        = METRICS_DATA.device;
  trainedAt     = new Date(METRICS_DATA.trained_at).toLocaleDateString('es-CO', {
    year: 'numeric', month: 'long', day: 'numeric'
  });

  // ── Datos de curvas ───────────────────────────────────────────────────────
  trainLoss = METRICS_DATA.history.train_loss;
  valLoss   = METRICS_DATA.history.val_loss;
  trainAcc  = METRICS_DATA.history.train_acc;
  valAcc    = METRICS_DATA.history.val_acc;

  // ── SVG chart config ──────────────────────────────────────────────────────
  svgW = 860;
  svgH = 260;
  pad  = 48;

  // ── Charts tab ───────────────────────────────────────────────────────────
  activeChart: 'loss' | 'acc' | 'img' = 'loss';

  // ── Tabla ─────────────────────────────────────────────────────────────────
  filterText = '';
  sortBy: 'f1' | 'precision' | 'recall' | 'name' = 'f1';
  sortAsc = false;

  allClasses: ClassRow[] = [];
  perfectClasses = 0;
  lowClasses = 0;

  get epochLabels(): { ep: number; px: number }[] {
    const n = this.epochs;
    const step = Math.ceil(n / 6);
    const labels: { ep: number; px: number }[] = [];
    for (let i = 0; i < n; i += step) {
      labels.push({ ep: i + 1, px: this.xOf(i, n) });
    }
    labels.push({ ep: n, px: this.xOf(n - 1, n) });
    return labels;
  }

  get filteredClasses(): ClassRow[] {
    const txt = this.filterText.toLowerCase();
    let rows = this.allClasses.filter(r => r.name.toLowerCase().includes(txt));
    rows = rows.sort((a, b) => {
      let diff = 0;
      if (this.sortBy === 'name')      diff = a.name.localeCompare(b.name);
      else if (this.sortBy === 'f1')        diff = a.f1 - b.f1;
      else if (this.sortBy === 'precision') diff = a.precision - b.precision;
      else if (this.sortBy === 'recall')    diff = a.recall - b.recall;
      return this.sortAsc ? diff : -diff;
    });
    return rows;
  }

  ngOnInit() {
    this.allClasses = Object.entries(METRICS_DATA.per_class_report).map(([key, v]) => ({
      name: key.split('-').slice(1).join(' ').replace(/_/g, ' '),
      precision: v.precision,
      recall: v.recall,
      f1: v.f1,
      support: v.support,
    }));
    this.perfectClasses = this.allClasses.filter(c => c.f1 === 1).length;
    this.lowClasses     = this.allClasses.filter(c => c.f1 < 0.70).length;
  }

  // ── SVG helpers ───────────────────────────────────────────────────────────
  private xOf(i: number, n: number): number {
    return this.pad + (i / (n - 1)) * (this.svgW - this.pad * 2);
  }

  private minMax(data: number[]): { min: number; max: number } {
    return { min: Math.min(...data), max: Math.max(...data) };
  }

  private yOf(val: number, min: number, max: number): number {
    const topPad = 20;
    const botPad = 28;
    const h = this.svgH - topPad - botPad;
    return topPad + (1 - (val - min) / (max - min)) * h;
  }

  linePoints(data: number[], type: 'loss' | 'acc'): string {
    const allData = type === 'loss'
      ? [...this.trainLoss, ...this.valLoss]
      : [...this.trainAcc, ...this.valAcc];
    const { min, max } = this.minMax(allData);
    return data.map((v, i) =>
      `${this.xOf(i, data.length)},${this.yOf(v, min, max)}`
    ).join(' ');
  }

  areaPoints(data: number[], type: 'loss' | 'acc'): string {
    const allData = type === 'loss'
      ? [...this.trainLoss, ...this.valLoss]
      : [...this.trainAcc, ...this.valAcc];
    const { min, max } = this.minMax(allData);
    const n = data.length;
    const line = data.map((v, i) =>
      `${this.xOf(i, n)},${this.yOf(v, min, max)}`
    ).join(' ');
    const botY = this.svgH - 28;
    return `${this.xOf(0, n)},${botY} ${line} ${this.xOf(n - 1, n)},${botY}`;
  }

  gridYLines(type: 'loss' | 'acc'): { val: string; py: number }[] {
    const allData = type === 'loss'
      ? [...this.trainLoss, ...this.valLoss]
      : [...this.trainAcc, ...this.valAcc];
    const { min, max } = this.minMax(allData);
    const steps = 5;
    const lines: { val: string; py: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const v = min + (max - min) * (i / steps);
      lines.push({
        val: type === 'acc' ? (v * 100).toFixed(0) + '%' : v.toFixed(2),
        py: this.yOf(v, min, max)
      });
    }
    return lines;
  }
}