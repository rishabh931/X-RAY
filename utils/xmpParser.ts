
import { Metadata, MaskData, MaskGeometry } from '../types';

export const parseXMP = (text: string, fileName: string): Metadata => {
  const xmpStart = text.indexOf('<x:xmpmeta');
  const xmpEnd = text.indexOf('</x:xmpmeta>');

  if (xmpStart === -1 || xmpEnd === -1) {
    throw new Error("No XMP metadata found in the provided file chunk.");
  }

  const xmpData = text.substring(xmpStart, xmpEnd + 12);
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmpData, "text/xml");
  const desc = xmlDoc.getElementsByTagName('rdf:Description')[0];

  if (!desc) throw new Error("Invalid XMP structure: rdf:Description not found.");

  const getAttr = (name: string, el: Element = desc): string => {
    return el.getAttribute(`crs:${name}`) || 
           el.getAttribute(name) || 
           "0";
  };

  const getFloat = (name: string, el: Element = desc): number => {
    const val = getAttr(name, el);
    const floatVal = parseFloat(val);
    return isNaN(floatVal) ? 0 : floatVal;
  };

  const getList = (name: string): string[] => {
    const tag = desc.getElementsByTagName(`crs:${name}`)[0];
    return tag ? Array.from(tag.getElementsByTagName('rdf:li')).map(i => i.textContent || "") : [];
  };

  // --- Mask Parsing Logic ---
  const masks: MaskData[] = [];
  const maskGroupRoot = desc.getElementsByTagName('crs:MaskGroupBasedCorrections')[0] || 
                       desc.getElementsByTagName('MaskGroupBasedCorrections')[0];
  
  if (maskGroupRoot) {
    const seq = maskGroupRoot.getElementsByTagName('rdf:Seq')[0] || 
               maskGroupRoot.getElementsByTagName('Seq')[0];
    
    if (seq) {
      const maskGroups = Array.from(seq.children).filter(node => 
        node.nodeName === 'rdf:li' || node.nodeName === 'li'
      );

      maskGroups.forEach((maskGroupLi, index) => {
        let dataNode = maskGroupLi as Element;
        const nestedDesc = maskGroupLi.getElementsByTagName('rdf:Description')[0] || 
                          maskGroupLi.getElementsByTagName('Description')[0];
        
        if (nestedDesc && nestedDesc.parentNode === maskGroupLi) {
          dataNode = nestedDesc;
        }

        const name = dataNode.getAttribute('crs:Name') || dataNode.getAttribute('Name') || `Mask ${index + 1}`;
        
        let type = 'Unknown';
        let icon: MaskData['icon'] = 'default';
        let geometry: MaskGeometry = {};
        
        const maskChildrenRoot = dataNode.getElementsByTagName('crs:Masks')[0] || 
                                dataNode.getElementsByTagName('Masks')[0];
                                
        if (maskChildrenRoot) {
           const seqInner = maskChildrenRoot.getElementsByTagName('rdf:Seq')[0] ||
                       maskChildrenRoot.getElementsByTagName('Seq')[0];
           
           const internalMasks = seqInner 
             ? Array.from(seqInner.children).filter(n => n.nodeName === 'rdf:li' || n.nodeName === 'li')
             : Array.from(maskChildrenRoot.getElementsByTagName('rdf:li'));

           if (internalMasks.length > 0) {
             let innerDataNode = internalMasks[0] as Element;
             const innerDesc = internalMasks[0].getElementsByTagName('rdf:Description')[0];
             if (innerDesc) innerDataNode = innerDesc;

             const what = innerDataNode.getAttribute('crs:What') || innerDataNode.getAttribute('What');
             
             const getGeometryAttr = (attrName: string) => {
                return innerDataNode.getAttribute(`crs:${attrName}`) || innerDataNode.getAttribute(attrName) || undefined;
             };

             const getInnerList = (node: Element, tag: string): string[] => {
                const el = node.getElementsByTagName(`crs:${tag}`)[0] || node.getElementsByTagName(tag)[0];
                if (el) {
                    const seq = el.getElementsByTagName('rdf:Seq')[0] || el.getElementsByTagName('Seq')[0];
                    if (seq) {
                        return Array.from(seq.children)
                            .filter(n => n.nodeName === 'rdf:li' || n.nodeName === 'li')
                            .map(c => c.textContent || "")
                            .filter(s => s.trim().length > 0);
                    }
                }
                return [];
             };

             geometry = {
                angle: getGeometryAttr('Angle'),
                center: getGeometryAttr('Center'), 
                radius: getGeometryAttr('Radius'),
                path: getGeometryAttr('Path'),
                dabs: getInnerList(innerDataNode, 'Dabs')
             };
             
             if (what) {
               if (what === 'Mask/Gradient') { type = 'Linear Gradient'; icon = 'linear'; }
               else if (what === 'Mask/Circular') { type = 'Radial Gradient'; icon = 'radial'; }
               else if (what === 'Mask/Brush') { type = 'Brush'; icon = 'brush'; }
               else if (what === 'Mask/Image') { type = 'AI / Select Subject/Sky'; icon = 'ai'; }
               else if (what === 'Mask/Luminance') { type = 'Luminance Range'; icon = 'range'; }
               else if (what === 'Mask/Color') { type = 'Color Range'; icon = 'range'; }
               else if (what === 'Mask/Depth') { type = 'Depth Range'; icon = 'range'; }
               else if (what === 'Mask/Paint') { type = 'Brush'; icon = 'brush'; }
               else { 
                 type = what.replace('Mask/', ''); 
                 icon = 'default'; 
               }
             }
           }
        }

        const getMaskAttr = (baseName: string): number => {
           const val1 = dataNode.getAttribute(`crs:Local${baseName}`);
           const val2 = dataNode.getAttribute(`crs:${baseName}`);
           const val3 = dataNode.getAttribute(`Local${baseName}`);
           const val4 = dataNode.getAttribute(baseName);
           return parseFloat(val1 || val2 || val3 || val4 || "0");
        };

        const adjustments = {
          exposure: getMaskAttr('Exposure2012'),
          contrast: getMaskAttr('Contrast2012'),
          highlights: getMaskAttr('Highlights2012'),
          shadows: getMaskAttr('Shadows2012'),
          whites: getMaskAttr('Whites2012'),
          blacks: getMaskAttr('Blacks2012'),
          temp: getMaskAttr('Temperature'),
          tint: getMaskAttr('Tint'),
          texture: getMaskAttr('Texture'),
          clarity: getMaskAttr('Clarity2012'),
          dehaze: getMaskAttr('Dehaze'),
          saturation: getMaskAttr('Saturation'),
          sharpness: getMaskAttr('Sharpness'),
        };
        
        const hasAdjustments = Object.values(adjustments).some(val => val !== 0);

        if (hasAdjustments) {
          masks.push({
            id: index,
            name,
            type,
            icon,
            geometry,
            adjustments
          });
        }
      });
    }
  }

  // --- Color Grading Parsing (Modern & Legacy) ---
  
  // Try Modern Color Grading Tags first
  let gradeShadowHue = getFloat('ColorGradeShadowHue');
  let gradeShadowSat = getFloat('ColorGradeShadowSat');
  let gradeShadowLum = getFloat('ColorGradeShadowLum');

  let gradeMidtoneHue = getFloat('ColorGradeMidtoneHue');
  let gradeMidtoneSat = getFloat('ColorGradeMidtoneSat');
  let gradeMidtoneLum = getFloat('ColorGradeMidtoneLum');

  let gradeHighlightHue = getFloat('ColorGradeHighlightHue');
  let gradeHighlightSat = getFloat('ColorGradeHighlightSat');
  let gradeHighlightLum = getFloat('ColorGradeHighlightLum');

  let gradeBlending = getFloat('ColorGradeBlending');
  let gradeBalance = getFloat('ColorGradeBalance');
  
  let gradeGlobalHue = getFloat('ColorGradeGlobalHue');
  let gradeGlobalSat = getFloat('ColorGradeGlobalSat');
  let gradeGlobalLum = getFloat('ColorGradeGlobalLum');

  // If Modern tags are empty (all zeros), check for Legacy Split Toning
  const hasModernGrading = [
      gradeShadowHue, gradeShadowSat, gradeShadowLum, 
      gradeMidtoneHue, gradeMidtoneSat, gradeMidtoneLum, 
      gradeHighlightHue, gradeHighlightSat, gradeHighlightLum
  ].some(v => v !== 0);

  if (!hasModernGrading) {
      // Legacy Mappings
      const splitShadowHue = getFloat('SplitToningShadowHue');
      const splitShadowSat = getFloat('SplitToningShadowSaturation');
      const splitHighlightHue = getFloat('SplitToningHighlightHue');
      const splitHighlightSat = getFloat('SplitToningHighlightSaturation');
      const splitBalance = getFloat('SplitToningBalance');

      if (splitShadowHue !== 0 || splitShadowSat !== 0 || splitHighlightHue !== 0 || splitHighlightSat !== 0) {
          gradeShadowHue = splitShadowHue;
          gradeShadowSat = splitShadowSat;
          gradeHighlightHue = splitHighlightHue;
          gradeHighlightSat = splitHighlightSat;
          gradeBalance = splitBalance;
          // Midtones/Global remain 0
      }
  }

  return {
    fileName,
    wb: getAttr('WhiteBalance') || 'As Shot',
    temp: Math.round(getFloat('Temperature')) || 5000,
    tint: Math.round(getFloat('Tint')) || 0,
    exposure: getFloat('Exposure2012'),
    contrast: getFloat('Contrast2012'),
    highlights: getFloat('Highlights2012'),
    shadows: getFloat('Shadows2012'),
    whites: getFloat('Whites2012'),
    blacks: getFloat('Blacks2012'),
    texture: getFloat('Texture'),
    clarity: getFloat('Clarity2012'),
    dehaze: getFloat('Dehaze'),
    vibrance: getFloat('Vibrance'),
    saturation: getFloat('Saturation'),
    curvePoints: getList('ToneCurvePV2012'),
    
    sharpening: getFloat('Sharpness'),
    sharpeningRadius: getFloat('SharpnessRadius') || 1.0,
    sharpeningDetail: getFloat('SharpnessDetail') || 25,
    sharpeningMasking: getFloat('SharpnessMasking'),
    
    noiseReduction: getFloat('LuminanceSmoothing'),
    noiseReductionDetail: getFloat('LuminanceNoiseReductionDetail') || 50,
    noiseReductionContrast: getFloat('LuminanceNoiseReductionContrast'),
    
    colorNoiseReduction: getFloat('ColorNoiseReduction'),
    colorNoiseReductionDetail: getFloat('ColorNoiseReductionDetail') || 50,
    colorNoiseReductionSmoothness: getFloat('ColorNoiseReductionSmoothness') || 50,
    
    masks,

    mix: [
        { n:'Red', c:'red', h: getFloat('HueAdjustmentRed'), s: getFloat('SaturationAdjustmentRed'), l: getFloat('LuminanceAdjustmentRed') },
        { n:'Orange', c:'orange', h: getFloat('HueAdjustmentOrange'), s: getFloat('SaturationAdjustmentOrange'), l: getFloat('LuminanceAdjustmentOrange') },
        { n:'Yellow', c:'yellow', h: getFloat('HueAdjustmentYellow'), s: getFloat('SaturationAdjustmentYellow'), l: getFloat('LuminanceAdjustmentYellow') },
        { n:'Green', c:'green', h: getFloat('HueAdjustmentGreen'), s: getFloat('SaturationAdjustmentGreen'), l: getFloat('LuminanceAdjustmentGreen') },
        { n:'Aqua', c:'aqua', h: getFloat('HueAdjustmentAqua'), s: getFloat('SaturationAdjustmentAqua'), l: getFloat('LuminanceAdjustmentAqua') },
        { n:'Blue', c:'blue', h: getFloat('HueAdjustmentBlue'), s: getFloat('SaturationAdjustmentBlue'), l: getFloat('LuminanceAdjustmentBlue') },
        { n:'Purple', c:'purple', h: getFloat('HueAdjustmentPurple'), s: getFloat('SaturationAdjustmentPurple'), l: getFloat('LuminanceAdjustmentPurple') },
        { n:'Magenta', c:'magenta', h: getFloat('HueAdjustmentMagenta'), s: getFloat('SaturationAdjustmentMagenta'), l: getFloat('LuminanceAdjustmentMagenta') },
    ],

    gradeShadowHue,
    gradeShadowSat,
    gradeShadowLum,
    gradeMidtoneHue,
    gradeMidtoneSat,
    gradeMidtoneLum,
    gradeHighlightHue,
    gradeHighlightSat,
    gradeHighlightLum,
    gradeGlobalHue,
    gradeGlobalSat,
    gradeGlobalLum,
    gradeBlending,
    gradeBalance
  };
};
