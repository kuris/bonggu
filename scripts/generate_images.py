#!/usr/bin/env python3
"""Generate Bonggu source art through the Night Series Draw Things HTTP workflow."""
import importlib.util
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = root.parent / 'nightharbor' / 'tools' / 'generate_images.py'
spec = importlib.util.spec_from_file_location('night_series_images', source)
pipeline = importlib.util.module_from_spec(spec)
spec.loader.exec_module(pipeline)
pipeline.ROOT = root
pipeline.main()
