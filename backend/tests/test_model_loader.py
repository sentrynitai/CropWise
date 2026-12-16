
from app.services import model_loader


def test_model_file_missing(monkeypatch, tmp_path):

    monkeypatch.setattr(
        model_loader,
        "MODEL_PATH",
        tmp_path / "missing.joblib"
    )

    monkeypatch.setattr(model_loader, "_model", None)

    result = model_loader.load_model()

    assert result is False
    assert model_loader.get_model() is None


def test_model_load_success(monkeypatch, tmp_path):

    model_path = tmp_path / "crop_model.joblib"
    model_path.touch()

    fake_model = object()

    monkeypatch.setattr(
        model_loader,
        "MODEL_PATH",
        model_path
    )

    monkeypatch.setattr(
        model_loader,
        "_model",
        None
    )

    monkeypatch.setattr(
        model_loader.joblib,
        "load",
        lambda path: fake_model
    )

    result = model_loader.load_model()

    assert result is True
    assert model_loader.get_model() is fake_model
    assert model_loader.get_model_status()["status"] == "ready"


def test_model_load_failure(monkeypatch, tmp_path):

    model_path = tmp_path / "crop_model.joblib"
    model_path.touch()

    monkeypatch.setattr(
        model_loader,
        "MODEL_PATH",
        model_path
    )

    monkeypatch.setattr(model_loader, "_model", None)

    def raise_error(path):
        raise ValueError("Invalid model file")

    monkeypatch.setattr(
        model_loader.joblib,
        "load",
        raise_error
    )

    result = model_loader.load_model()

    assert result is False
    assert model_loader.get_model() is None
    assert model_loader.get_model_status()["status"] == "pending"
