// Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
//! A tone that grows as a howl does: the M401F finds it and puts a notch on it.
use serde_json::json;
use wbs_feedback_suppressor::M401F;

fn main() {
    let mut fbs = M401F::new();
    fbs.set(json!({"depth_db": 12.0, "sens_db": 12.0}).as_object().unwrap()).unwrap();
    // one second at 48 kHz, 2 kHz, 60 dB louder at its end than at its start
    let mut x: Vec<f32> = (0..48000).map(|i| i as f32 / 48000.0).map(|t| 0.0005 * 1000f32.powf(t) * (t * 2000.0 * std::f32::consts::TAU).sin()).collect();
    for block in x.chunks_mut(480) {
        fbs.process(48000, &mut [block]); // one slice for each channel
    }
    let m = fbs.meters();
    println!("a howl at {} Hz, {} notch(es)", m["last_hz"], m["count"]);
    assert!(m["count"].as_u64() >= Some(1) && (m["last_hz"].as_f64().unwrap() - 2000.0).abs() < 10.0);
}
